import {
  useLoaderData,
  type HeadersFunction,
  type LoaderFunctionArgs,
} from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { getShopPlan, type SampleFlowPlan } from "../utils/billing.server";
import { SampleFlowShell } from "../components/SampleFlowShell";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const currentPlan = await getShopPlan(session.shop);
  return { currentPlan };
};

const PLANS: Array<{
  id: SampleFlowPlan;
  name: string;
  price: string;
  description: string;
  features: string[];
}> = [
  {
    id: "FREE",
    name: "Free",
    price: "$0/month",
    description: "Essential sample request management for new stores.",
    features: [
      "Up to 20 sample requests per month",
      "Basic product sample configuration",
      "Basic sample request management",
      "Dashboard with basic statistics",
      "Standard request approval and rejection",
    ],
  },
  {
    id: "PRO",
    name: "Pro",
    price: "$49/month",
    description: "Unlimited sampling and customization for growing brands.",
    features: [
      "Unlimited sample requests",
      "Free and paid sample configuration",
      "Email notifications",
      "Customizable request forms",
      "Customer sample request limits",
      "Basic analytics",
    ],
  },
  {
    id: "BUSINESS",
    name: "Business",
    price: "$99/month",
    description: "Advanced stock controls and priority support at scale.",
    features: [
      "Everything in Pro",
      "Advanced sample stock management",
      "Advanced analytics",
      "Custom notification templates",
      "Advanced request controls",
      "Priority support",
    ],
  },
];

export default function PricingPage() {
  const { currentPlan } = useLoaderData<typeof loader>();

  return (
    <SampleFlowShell activeSection="pricing">
      <header className="sf-header">
        <h1 className="sf-title">Pricing</h1>
        <p className="sf-subtitle">
          Current plan: <strong>{currentPlan}</strong> — manage your SampleFlow
          subscription in Shopify Admin.
        </p>
      </header>

      <section className="sf-kpi-grid-3" aria-label="SampleFlow pricing plans">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === currentPlan;
          return (
            <div
              key={plan.id}
              className="sf-card"
              style={{
                padding: "20px",
                borderColor: isCurrent ? "#008060" : undefined,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "8px",
                }}
              >
                <h2 className="sf-card-title">{plan.name}</h2>
                {isCurrent && (
                  <span className="sf-badge sf-badge-approved">Current</span>
                )}
              </div>
              <div
                style={{
                  fontSize: "24px",
                  fontWeight: 700,
                  marginBottom: "8px",
                }}
              >
                {plan.price}
              </div>
              <p className="sf-subtitle" style={{ marginBottom: "14px" }}>
                {plan.description}
              </p>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: "18px",
                  fontSize: "13px",
                  lineHeight: 1.6,
                  color: "#4a4f55",
                }}
              >
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </SampleFlowShell>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
