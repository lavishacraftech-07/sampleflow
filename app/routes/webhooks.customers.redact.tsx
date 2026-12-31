import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

interface CustomersRedactPayload {
  customer?: {
    email?: string;
    phone?: string;
  };
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload } = await authenticate.webhook(request);
  const data = payload as CustomersRedactPayload;
  const email = data.customer?.email?.trim();

  if (email) {
    const result = await db.sampleRequest.updateMany({
      where: { shop, customerEmail: email },
      data: {
        customerName: "Redacted Customer",
        customerEmail: "redacted@example.invalid",
        customerPhone: null,
        shippingAddress: "Redacted",
        customerMessage: null,
      },
    });
    console.log(
      `Received ${topic} webhook for ${shop}: anonymized ${result.count} sample request(s).`,
    );
  } else {
    console.log(
      `Received ${topic} webhook for ${shop}: no customer email provided.`,
    );
  }

  return new Response();
};
