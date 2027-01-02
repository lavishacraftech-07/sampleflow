import { unauthenticated } from "../shopify.server";

export type SampleFlowPlan = "FREE" | "PRO" | "BUSINESS";

interface ActiveSubscription {
  name?: string;
  status?: string;
}

interface BillingGraphQLResponse {
  data?: {
    currentAppInstallation?: {
      activeSubscriptions?: ActiveSubscription[];
    };
  };
}

export async function getShopPlan(shop: string): Promise<SampleFlowPlan> {
  try {
    const { admin } = await unauthenticated.admin(shop);
    const response = await admin.graphql(`#graphql
      query SampleFlowActiveSubscriptions {
        currentAppInstallation {
          activeSubscriptions {
            name
            status
          }
        }
      }
    `);

    const json = (await response.json()) as BillingGraphQLResponse;
    const subs = json.data?.currentAppInstallation?.activeSubscriptions ?? [];
    const active = subs.find((s) => s.status === "ACTIVE");

    if (!active?.name) {
      return "FREE";
    }

    const name = active.name.toUpperCase();
    if (name.includes("BUSINESS")) return "BUSINESS";
    if (name.includes("PRO")) return "PRO";
    return "FREE";
  } catch {
    return "FREE";
  }
}
