import {
  Link,
  useLoaderData,
  type HeadersFunction,
  type LoaderFunctionArgs,
} from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import db from "../db.server";
import { SampleFlowShell } from "../components/SampleFlowShell";
import { StatusBadge } from "../components/StatusBadge";
import type { SampleRequestStatus } from "../data/mockSampleRequests";

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  const [total, pending, approved, rejected, recentRows] = await Promise.all([
    db.sampleRequest.count({ where: { shop } }),
    db.sampleRequest.count({ where: { shop, status: "Pending" } }),
    db.sampleRequest.count({ where: { shop, status: "Approved" } }),
    db.sampleRequest.count({ where: { shop, status: "Rejected" } }),
    db.sampleRequest.findMany({
      where: { shop },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  return {
    kpis: [
      { label: "Total Requests", value: total, tone: "neutral" as const },
      { label: "Pending Requests", value: pending, tone: "warning" as const },
      { label: "Approved Requests", value: approved, tone: "success" as const },
      { label: "Rejected Requests", value: rejected, tone: "critical" as const },
    ],
    recentRequests: recentRows.map((row) => ({
      id: row.id,
      customerName: row.customerName,
      email: row.customerEmail,
      product: row.productTitle,
      sampleQuantity: row.quantity,
      requestDate: formatDate(row.createdAt),
      status: row.status as SampleRequestStatus,
    })),
  };
};

export default function Index() {
  const { kpis, recentRequests } = useLoaderData<typeof loader>();

  return (
    <SampleFlowShell activeSection="dashboard">
      <header className="sf-header">
        <h1 className="sf-title">SampleFlow</h1>
        <p className="sf-subtitle">
          Manage your product sample requests in one place.
        </p>
      </header>

      <section className="sf-kpi-grid" aria-label="Sample request metrics">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="sf-kpi-card">
            <div className="sf-kpi-label">{kpi.label}</div>
            <div
              className={`sf-kpi-value${
                kpi.tone === "success" ? " is-success" : ""
              }`}
            >
              {kpi.value}
            </div>
          </div>
        ))}
      </section>

      <section className="sf-card" aria-label="Recent sample requests">
        <div className="sf-card-header">
          <h2 className="sf-card-title">Recent Sample Requests</h2>
          <Link
            to="/app/requests"
            className="sf-btn-primary"
            style={{ textDecoration: "none", display: "inline-block" }}
          >
            View All Requests
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <div className="sf-empty-state">
            <h3 className="sf-empty-title">No sample requests yet</h3>
            <p className="sf-empty-text">
              When customers request product samples from your storefront, they
              will appear here.
            </p>
          </div>
        ) : (
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Email</th>
                  <th>Product</th>
                  <th>Sample Quantity</th>
                  <th>Request Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.map((req) => (
                  <tr key={req.id}>
                    <td className="sf-customer-name">{req.customerName}</td>
                    <td className="sf-email">{req.email}</td>
                    <td>{req.product}</td>
                    <td>{req.sampleQuantity}</td>
                    <td>{req.requestDate}</td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </SampleFlowShell>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
