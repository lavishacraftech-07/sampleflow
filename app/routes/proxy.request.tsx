import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";
import { getShopPlan } from "../utils/billing.server";
import { sendSampleNotificationEmail } from "../utils/email.server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  let shop: string | undefined;
  try {
    const authResult = await authenticate.public.appProxy(request);
    shop = authResult.session?.shop;
    if (!shop) {
      const url = new URL(request.url);
      shop = url.searchParams.get("shop") || undefined;
    }
  } catch {
    return jsonResponse({ error: "Unauthorized App Proxy request." }, 401);
  }

  if (!shop) {
    return jsonResponse({ error: "Missing verified shop context." }, 401);
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: "Invalid JSON payload." }, 400);
  }

  const productId = String(payload.productId ?? "").trim();
  const productTitle = String(payload.productTitle ?? "").trim();
  const variantTitle = String(payload.variant ?? "Default").trim();
  const customerName = String(payload.customerName ?? "").trim();
  const customerEmail = String(payload.email ?? "").trim();
  const customerPhone = String(payload.phone ?? "").trim() || null;
  const shippingAddress = String(payload.address ?? "").trim();
  const customerMessage = String(payload.message ?? "").trim() || null;
  const quantity = Number(payload.quantity ?? 0);

  if (!productId || productId.length > 100) {
    return jsonResponse({ error: "Valid product ID is required." }, 400);
  }
  if (!productTitle || productTitle.length > 255) {
    return jsonResponse({ error: "Valid product title is required." }, 400);
  }
  if (variantTitle.length > 255) {
    return jsonResponse({ error: "Variant title is too long." }, 400);
  }
  if (!customerName || customerName.length > 120) {
    return jsonResponse(
      { error: "Customer name is required (max 120 characters)." },
      400,
    );
  }
  if (
    !customerEmail ||
    customerEmail.length > 254 ||
    !EMAIL_REGEX.test(customerEmail)
  ) {
    return jsonResponse({ error: "A valid email address is required." }, 400);
  }
  if (customerPhone && customerPhone.length > 40) {
    return jsonResponse({ error: "Phone number is too long." }, 400);
  }
  if (!shippingAddress || shippingAddress.length > 500) {
    return jsonResponse(
      { error: "Shipping address is required (max 500 characters)." },
      400,
    );
  }
  if (customerMessage && customerMessage.length > 1000) {
    return jsonResponse(
      { error: "Additional message is too long (max 1000 characters)." },
      400,
    );
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return jsonResponse({ error: "Quantity must be at least 1." }, 400);
  }

  const [shopSettings, productConfig] = await Promise.all([
    db.shopSettings.findUnique({ where: { shop } }),
    db.productSampleConfig.findUnique({
      where: { shop_productId: { shop, productId } },
    }),
  ]);

  if (shopSettings && !shopSettings.sampleRequestsEnabled) {
    return jsonResponse(
      { error: "Sample requests are currently disabled for this store." },
      403,
    );
  }

  if (!productConfig || !productConfig.sampleEnabled) {
    return jsonResponse(
      { error: "Sample requests are disabled for this product." },
      403,
    );
  }

  if (productConfig.availableSampleStock < quantity) {
    return jsonResponse(
      { error: "Insufficient sample stock available for this product." },
      400,
    );
  }

  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const [monthlyCount, duplicatePending, plan] = await Promise.all([
    db.sampleRequest.count({
      where: { shop, createdAt: { gte: monthStart } },
    }),
    db.sampleRequest.findFirst({
      where: {
        shop,
        productId,
        variantTitle,
        customerEmail,
        status: "Pending",
      },
      select: { id: true },
    }),
    getShopPlan(shop),
  ]);

  if (duplicatePending) {
    return jsonResponse(
      {
        error:
          "You already have a pending sample request for this product variant.",
      },
      409,
    );
  }

  if (plan === "FREE" && monthlyCount >= 20) {
    return jsonResponse(
      {
        error:
          "This store has reached its monthly sample request limit. Please contact the merchant.",
      },
      429,
    );
  }

  const existingCustomerRequests = await db.sampleRequest.count({
    where: {
      shop,
      productId,
      customerEmail,
      status: { not: "Rejected" },
    },
  });

  if (existingCustomerRequests >= productConfig.customerRequestLimit) {
    return jsonResponse(
      { error: "You have reached the sample request limit for this product." },
      400,
    );
  }

  const maxAllowed =
    productConfig?.maxSampleQuantity ?? shopSettings?.maxSampleQuantity ?? 3;

  if (quantity > maxAllowed) {
    return jsonResponse(
      { error: `Maximum sample quantity allowed is ${maxAllowed}.` },
      400,
    );
  }

  const [created] = await db.$transaction([
    db.sampleRequest.create({
      data: {
        shop,
        productId,
        productTitle,
        variantTitle,
        quantity,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        customerMessage,
        status: "Pending",
      },
    }),
    db.productSampleConfig.update({
      where: { shop_productId: { shop, productId } },
      data: { availableSampleStock: { decrement: quantity } },
    }),
  ]);

  if (shopSettings?.notifyNewRequest) {
    await sendSampleNotificationEmail({
      to: customerEmail,
      subject: `Sample Request Received: ${productTitle}`,
      text: `Hi ${customerName}, your sample request for ${productTitle} (${variantTitle}, Qty: ${quantity}) has been received and is pending merchant review.`,
    });
  }

  return jsonResponse({ ok: true, id: created.id }, 201);
};
