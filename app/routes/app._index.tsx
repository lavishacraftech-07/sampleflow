import { Link, type HeadersFunction, type LoaderFunctionArgs } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { SampleFlowShell } from "../components/SampleFlowShell";
import { StatusBadge } from "../components/StatusBadge";
import {
  DASHBOARD_KPIS,
  RECENT_SAMPLE_REQUESTS,
} from "../data/mockSampleRequests";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function Index() {
  return (
    <SampleFlowShell activeSection="dashboard">
      <header className="sf-header">
        <h1 className="sf-title">SampleFlow</h1>
        <p className="sf-subtitle">
          Manage your product sample requests in one place.
        </p>
      </header>

      <section className="sf-kpi-grid" aria-label="Sample request metrics">
        {DASHBOARD_KPIS.map((kpi) => (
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
              {RECENT_SAMPLE_REQUESTS.map((req) => (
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
      </section>
    </SampleFlowShell>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
