import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

interface CustomersDataRequestPayload {
  customer?: {
    email?: string;
    phone?: string;
  };
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload } = await authenticate.webhook(request);
  const data = payload as CustomersDataRequestPayload;
  const email = data.customer?.email?.trim();

  if (email) {
    const records = await db.sampleRequest.findMany({
      where: { shop, customerEmail: email },
      select: {
        id: true,
        productId: true,
        productTitle: true,
        variantTitle: true,
        quantity: true,
        status: true,
        createdAt: true,
      },
    });
    console.log(
      `Received ${topic} webhook for ${shop}: found ${records.length} matching sample request(s).`,
    );
  } else {
    console.log(
      `Received ${topic} webhook for ${shop}: no customer email provided.`,
    );
  }

  return new Response();
};
