import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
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

  const url = new URL(request.url);
  const productId = (url.searchParams.get("productId") || "").trim();

  const [shopSettings, productConfig] = await Promise.all([
    db.shopSettings.findUnique({ where: { shop } }),
    productId
      ? db.productSampleConfig.findUnique({
          where: { shop_productId: { shop, productId } },
        })
      : Promise.resolve(null),
  ]);

  const globallyEnabled = shopSettings
    ? shopSettings.sampleRequestsEnabled
    : true;
  const productEnabled = productConfig ? productConfig.sampleEnabled : false;
  const maxQuantity =
    productConfig?.maxSampleQuantity ?? shopSettings?.maxSampleQuantity ?? 3;

  return jsonResponse({
    enabled: globallyEnabled && productEnabled,
    maxQuantity,
    samplePrice: productConfig?.samplePrice ?? 0,
    shippingFee: productConfig?.shippingFee ?? 0,
    availableSampleStock: productConfig?.availableSampleStock ?? 0,
    settings: shopSettings
      ? {
          buttonText: shopSettings.buttonText,
          buttonBgColor: shopSettings.buttonBgColor,
          buttonTextColor: shopSettings.buttonTextColor,
          buttonSize: shopSettings.buttonSize,
          buttonAlignment: shopSettings.buttonAlignment,
          popupHeading: shopSettings.popupHeading,
          popupDescription: shopSettings.popupDescription,
          popupBgColor: shopSettings.popupBgColor,
          popupBorderRadius: shopSettings.popupBorderRadius,
          showCloseButton: shopSettings.showCloseButton,
          submitButtonText: shopSettings.submitButtonText,
          successMessage: shopSettings.successMessage,
          showCustomerMessage: shopSettings.showCustomerMessage,
        }
      : null,
  });
};
