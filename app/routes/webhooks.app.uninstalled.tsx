import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // Idempotent cleanup: safe even if delivered multiple times after uninstall.
  await db.$transaction([
    db.session.deleteMany({ where: { shop } }),
    db.sampleRequest.deleteMany({ where: { shop } }),
    db.productSampleConfig.deleteMany({ where: { shop } }),
    db.shopSettings.deleteMany({ where: { shop } }),
  ]);

  return new Response();
};
