import { useMemo, useState } from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { SampleFlowShell } from "../components/SampleFlowShell";
import { INITIAL_PRODUCTS, type MockProduct } from "../data/mockProducts";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

type ProductFilter = "All" | "Enabled" | "Disabled";

const INITIAL_ENABLED_COUNT = INITIAL_PRODUCTS.filter(
  (p) => p.sampleEnabled,
).length;

export default function ProductsPage() {
  const [products, setProducts] = useState<MockProduct[]>(INITIAL_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<ProductFilter>("All");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [draftEnabled, setDraftEnabled] = useState(true);
  const [draftMaxQty, setDraftMaxQty] = useState(1);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId],
  );

  const summary = useMemo(() => {
    const currentEnabled = products.filter((p) => p.sampleEnabled).length;
    const delta = currentEnabled - INITIAL_ENABLED_COUNT;
    return {
      total: 24,
      enabled: 16 + delta,
      disabled: 8 - delta,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesFilter =
        filter === "All" ||
        (filter === "Enabled" && product.sampleEnabled) ||
        (filter === "Disabled" && !product.sampleEnabled);
      const matchesSearch =
        q === "" || product.name.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [products, searchQuery, filter]);

  const handleToggleProduct = (id: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, sampleEnabled: !p.sampleEnabled } : p,
      ),
    );
  };

  const openProductDrawer = (product: MockProduct) => {
    setSelectedProductId(product.id);
    setDraftEnabled(product.sampleEnabled);
    setDraftMaxQty(product.maxSampleQuantity);
  };

  const handleSaveDrawer = () => {
    if (!selectedProduct) return;
    const safeQty = Math.max(1, Math.min(20, Number(draftMaxQty) || 1));
    setProducts((prev) =>
      prev.map((p) =>
        p.id === selectedProduct.id
          ? {
              ...p,
              sampleEnabled: draftEnabled,
              maxSampleQuantity: safeQty,
            }
          : p,
      ),
    );
    setSelectedProductId(null);
  };

  return (
    <SampleFlowShell activeSection="products">
      <header className="sf-header">
        <h1 className="sf-title">Products</h1>
        <p className="sf-subtitle">
          Manage which products are available for sample requests.
        </p>
      </header>

      <section className="sf-kpi-grid-3" aria-label="Product summary">
        <div className="sf-kpi-card">
          <div className="sf-kpi-label">Total Products</div>
          <div className="sf-kpi-value">{summary.total}</div>
        </div>
        <div className="sf-kpi-card">
          <div className="sf-kpi-label">Sample Enabled</div>
          <div className="sf-kpi-value is-success">{summary.enabled}</div>
        </div>
        <div className="sf-kpi-card">
          <div className="sf-kpi-label">Sample Disabled</div>
          <div className="sf-kpi-value">{summary.disabled}</div>
        </div>
      </section>

      <section className="sf-card" aria-label="Products list">
        <div className="sf-controls">
          <div className="sf-search-wrap">
            <input
              type="search"
              className="sf-search-input"
              placeholder="Search products by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
            />
          </div>

          <div
            className="sf-filter-group"
            role="group"
            aria-label="Filter products"
          >
            {(
              [
                { key: "All", label: "All Products" },
                { key: "Enabled", label: "Sample Enabled" },
                { key: "Disabled", label: "Sample Disabled" },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                className={`sf-filter-btn${
                  filter === item.key ? " is-active" : ""
                }`}
                onClick={() => setFilter(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="sf-empty-state">
            <h2 className="sf-empty-title">No products found</h2>
            <p className="sf-empty-text">
              Try adjusting your product search or filter.
            </p>
            <button
              type="button"
              className="sf-btn-secondary"
              onClick={() => {
                setSearchQuery("");
                setFilter("All");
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
                  <th>Product</th>
                  <th>Product Type</th>
                  <th>Price</th>
                  <th>Variants</th>
                  <th>Sample Request Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="sf-product-cell">
                        <span
                          className="sf-product-thumb"
                          style={{ backgroundColor: product.swatchColor }}
                          aria-hidden="true"
                        >
                          {product.name.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="sf-customer-name">{product.name}</span>
                      </div>
                    </td>
                    <td>{product.type}</td>
                    <td>{product.price}</td>
                    <td>{product.variants.length} variants</td>
                    <td>
                      <div className="sf-status-toggle-wrap">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={product.sampleEnabled}
                          aria-label={`Toggle sample requests for ${product.name}`}
                          className={`sf-toggle-btn${
                            product.sampleEnabled ? " is-on" : ""
                          }`}
                          onClick={() => handleToggleProduct(product.id)}
                        >
                          <span className="sf-toggle-knob" />
                        </button>
                        <span
                          className={`sf-badge ${
                            product.sampleEnabled
                              ? "sf-badge-approved"
                              : "sf-badge-completed"
                          }`}
                        >
                          {product.sampleEnabled ? "Enabled" : "Disabled"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="sf-btn-secondary"
                        onClick={() => openProductDrawer(product)}
                      >
                        Configure
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedProduct && (
        <div
          className="sf-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sf-product-drawer-title"
          onClick={() => setSelectedProductId(null)}
        >
          <div className="sf-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="sf-drawer-header">
              <h2 id="sf-product-drawer-title" className="sf-drawer-title">
                {selectedProduct.name}
              </h2>
              <button
                type="button"
                className="sf-drawer-close"
                onClick={() => setSelectedProductId(null)}
              >
                Close
              </button>
            </div>

            <div className="sf-drawer-body">
              <div className="sf-detail-section">
                <h3 className="sf-detail-heading">Product Information</h3>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Product ID</span>
                  <span className="sf-detail-value">{selectedProduct.id}</span>
                </div>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Product Type</span>
                  <span className="sf-detail-value">
                    {selectedProduct.type}
                  </span>
                </div>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Price</span>
                  <span className="sf-detail-value">
                    {selectedProduct.price}
                  </span>
                </div>
              </div>

              <div className="sf-detail-section">
                <h3 className="sf-detail-heading">
                  Available Variants / Colors
                </h3>
                <div className="sf-variant-chips">
                  {selectedProduct.variants.map((variant) => (
                    <span key={variant} className="sf-variant-chip">
                      {variant}
                    </span>
                  ))}
                </div>
              </div>

              <div className="sf-detail-section">
                <h3 className="sf-detail-heading">Sample Request Settings</h3>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">
                    Allow Sample Requests
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draftEnabled}
                    className={`sf-toggle-btn${draftEnabled ? " is-on" : ""}`}
                    onClick={() => setDraftEnabled((prev) => !prev)}
                  >
                    <span className="sf-toggle-knob" />
                  </button>
                </div>

                <div className="sf-field">
                  <label
                    htmlFor="sf-max-sample-qty"
                    className="sf-field-label"
                  >
                    Maximum Sample Quantity
                  </label>
                  <input
                    id="sf-max-sample-qty"
                    type="number"
                    min={1}
                    max={20}
                    className="sf-number-input"
                    value={draftMaxQty}
                    onChange={(e) => setDraftMaxQty(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <div className="sf-drawer-footer">
              <div className="sf-action-grid">
                <button
                  type="button"
                  className="sf-btn-action"
                  onClick={() => setSelectedProductId(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="sf-btn-action sf-btn-approve"
                  onClick={handleSaveDrawer}
                >
                  Save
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
