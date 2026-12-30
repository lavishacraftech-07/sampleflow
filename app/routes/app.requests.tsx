import { useMemo, useState } from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { SampleFlowShell } from "../components/SampleFlowShell";
import { StatusBadge } from "../components/StatusBadge";
import {
  INITIAL_SAMPLE_REQUESTS,
  type SampleRequest,
  type SampleRequestStatus,
} from "../data/mockSampleRequests";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

type StatusFilter = "All" | "Pending" | "Approved" | "Rejected";

const STATUS_FILTERS: StatusFilter[] = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
];

export default function SampleRequestsPage() {
  const [requests, setRequests] = useState<SampleRequest[]>(
    INITIAL_SAMPLE_REQUESTS,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null,
  );

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedRequestId) ?? null,
    [requests, selectedRequestId],
  );

  const kpis = useMemo(() => {
    const all = requests.length;
    const pending = requests.filter((r) => r.status === "Pending").length;
    const approved = requests.filter((r) => r.status === "Approved").length;
    const rejected = requests.filter((r) => r.status === "Rejected").length;
    return [
      { label: "All Requests", value: all, isSuccess: false },
      { label: "Pending", value: pending, isSuccess: false },
      { label: "Approved", value: approved, isSuccess: true },
      { label: "Rejected", value: rejected, isSuccess: false },
    ];
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesStatus =
        statusFilter === "All" || req.status === statusFilter;
      const matchesQuery =
        q === "" ||
        req.customerName.toLowerCase().includes(q) ||
        req.email.toLowerCase().includes(q) ||
        req.product.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [requests, searchQuery, statusFilter]);

  const handleStatusChange = (id: string, nextStatus: SampleRequestStatus) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === id ? { ...req, status: nextStatus } : req,
      ),
    );
  };

  return (
    <SampleFlowShell activeSection="sample-requests">
      <header className="sf-header">
        <h1 className="sf-title">Sample Requests</h1>
        <p className="sf-subtitle">
          Review, filter, and manage customer product sample requests.
        </p>
      </header>

      <section className="sf-kpi-grid" aria-label="Sample request summary">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="sf-kpi-card">
            <div className="sf-kpi-label">{kpi.label}</div>
            <div
              className={`sf-kpi-value${kpi.isSuccess ? " is-success" : ""}`}
            >
              {kpi.value}
            </div>
          </div>
        ))}
      </section>

      <section className="sf-card" aria-label="All sample requests">
        <div className="sf-controls">
          <div className="sf-search-wrap">
            <input
              type="search"
              className="sf-search-input"
              placeholder="Search by customer name, email, or product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search sample requests"
            />
          </div>

          <div
            className="sf-filter-group"
            role="group"
            aria-label="Filter by status"
          >
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`sf-filter-btn${
                  statusFilter === filter ? " is-active" : ""
                }`}
                onClick={() => setStatusFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="sf-empty-state">
            <h2 className="sf-empty-title">No sample requests found</h2>
            <p className="sf-empty-text">
              Try adjusting your search query or status filter.
            </p>
            <button
              type="button"
              className="sf-btn-secondary"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("All");
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Customer Name</th>
                  <th>Email</th>
                  <th>Product</th>
                  <th>Variant / Color</th>
                  <th>Quantity</th>
                  <th>Request Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req) => (
                  <tr key={req.id}>
                    <td>{req.id}</td>
                    <td className="sf-customer-name">{req.customerName}</td>
                    <td className="sf-email">{req.email}</td>
                    <td>{req.product}</td>
                    <td>{req.variant}</td>
                    <td>{req.sampleQuantity}</td>
                    <td>{req.requestDate}</td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="sf-btn-secondary"
                        onClick={() => setSelectedRequestId(req.id)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedRequest && (
        <div
          className="sf-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sf-drawer-title"
          onClick={() => setSelectedRequestId(null)}
        >
          <div className="sf-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="sf-drawer-header">
              <h2 id="sf-drawer-title" className="sf-drawer-title">
                Request {selectedRequest.id}
              </h2>
              <button
                type="button"
                className="sf-drawer-close"
                onClick={() => setSelectedRequestId(null)}
              >
                Close
              </button>
            </div>

            <div className="sf-drawer-body">
              <div className="sf-detail-section">
                <h3 className="sf-detail-heading">Status &amp; Date</h3>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Current Status</span>
                  <span className="sf-detail-value">
                    <StatusBadge status={selectedRequest.status} />
                  </span>
                </div>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Request Date</span>
                  <span className="sf-detail-value">
                    {selectedRequest.requestDate}
                  </span>
                </div>
              </div>

              <div className="sf-detail-section">
                <h3 className="sf-detail-heading">Customer Information</h3>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Name</span>
                  <span className="sf-detail-value">
                    {selectedRequest.customerName}
                  </span>
                </div>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Email</span>
                  <span className="sf-detail-value">
                    {selectedRequest.email}
                  </span>
                </div>
              </div>

              <div className="sf-detail-section">
                <h3 className="sf-detail-heading">Product Information</h3>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Product</span>
                  <span className="sf-detail-value">
                    {selectedRequest.product}
                  </span>
                </div>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Variant / Color</span>
                  <span className="sf-detail-value">
                    {selectedRequest.variant}
                  </span>
                </div>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Requested Quantity</span>
                  <span className="sf-detail-value">
                    {selectedRequest.sampleQuantity}
                  </span>
                </div>
              </div>

              <div className="sf-detail-section">
                <h3 className="sf-detail-heading">Customer Message</h3>
                <p className="sf-detail-message">
                  {selectedRequest.customerMessage}
                </p>
              </div>
            </div>

            <div className="sf-drawer-footer">
              <div className="sf-action-grid">
                <button
                  type="button"
                  className="sf-btn-action sf-btn-approve"
                  disabled={selectedRequest.status === "Approved"}
                  onClick={() =>
                    handleStatusChange(selectedRequest.id, "Approved")
                  }
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="sf-btn-action sf-btn-reject"
                  disabled={selectedRequest.status === "Rejected"}
                  onClick={() =>
                    handleStatusChange(selectedRequest.id, "Rejected")
                  }
                >
                  Reject
                </button>
                <button
                  type="button"
                  className="sf-btn-action"
                  disabled={selectedRequest.status === "Shipped"}
                  onClick={() =>
                    handleStatusChange(selectedRequest.id, "Shipped")
                  }
                >
                  Mark as Shipped
                </button>
                <button
                  type="button"
                  className="sf-btn-action"
                  disabled={selectedRequest.status === "Completed"}
                  onClick={() =>
                    handleStatusChange(selectedRequest.id, "Completed")
                  }
                >
                  Mark as Completed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </SampleFlowShell>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
