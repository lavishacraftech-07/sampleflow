import { useMemo, useState } from "react";
import {
  useFetcher,
  useLoaderData,
  type ActionFunctionArgs,
  type HeadersFunction,
  type LoaderFunctionArgs,
} from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import db from "../db.server";
import { SampleFlowShell } from "../components/SampleFlowShell";

interface StoreProduct {
  id: string;
  title: string;
  productType: string;
  price: string;
  variants: string[];
  imageUrl: string | null;
  sampleEnabled: boolean;
  maxSampleQuantity: number;
  samplePrice: number;
  shippingFee: number;
  availableSampleStock: number;
  customerRequestLimit: number;
}

interface GraphQLProductsResponse {
  data?: {
    products?: {
      edges: Array<{
        node: {
          id: string;
          title: string;
          productType: string;
          featuredImage?: { url: string } | null;
          variants: {
            edges: Array<{
              node: {
                id: string;
                title: string;
                price: string;
              };
            }>;
          };
        };
      }>;
    };
  };
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const shop = session.shop;

  const [graphqlRes, configs] = await Promise.all([
    admin.graphql(`#graphql
      query SampleFlowProducts {
        products(first: 50) {
          edges {
            node {
              id
              title
              productType
              featuredImage {
                url
              }
              variants(first: 20) {
                edges {
                  node {
                    id
                    title
                    price
                  }
                }
              }
            }
          }
        }
      }
    `),
    db.productSampleConfig.findMany({ where: { shop } }),
  ]);

  const json = (await graphqlRes.json()) as GraphQLProductsResponse;
  const configMap = new Map(configs.map((c) => [c.productId, c]));

  const products: StoreProduct[] = (json.data?.products?.edges ?? []).map(
    ({ node }) => {
      const numericId = node.id.split("/").pop() || node.id;
      const cfg = configMap.get(numericId) ?? configMap.get(node.id);
      const firstVariant = node.variants.edges[0]?.node;
      return {
        id: numericId,
        title: node.title,
        productType: node.productType || "General",
        price: firstVariant?.price ? `$${firstVariant.price}` : "—",
        variants: node.variants.edges.map((v) => v.node.title),
        imageUrl: node.featuredImage?.url ?? null,
        sampleEnabled: cfg ? cfg.sampleEnabled : false,
        maxSampleQuantity: cfg ? cfg.maxSampleQuantity : 2,
        samplePrice: cfg ? cfg.samplePrice : 0,
        shippingFee: cfg ? cfg.shippingFee : 0,
        availableSampleStock: cfg ? cfg.availableSampleStock : 10,
        customerRequestLimit: cfg ? cfg.customerRequestLimit : 1,
      };
    },
  );

  return { products };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  const formData = await request.formData();
  const productId = String(formData.get("productId") ?? "").trim();
  const sampleEnabled = formData.get("sampleEnabled") === "true";
  const maxSampleQuantity = Math.max(
    1,
    Math.min(20, Number(formData.get("maxSampleQuantity") ?? 2) || 2),
  );
  const samplePrice = Math.max(0, Number(formData.get("samplePrice") ?? 0) || 0);
  const shippingFee = Math.max(0, Number(formData.get("shippingFee") ?? 0) || 0);
  const availableSampleStock = Math.max(
    0,
    Math.floor(Number(formData.get("availableSampleStock") ?? 10) || 0),
  );
  const customerRequestLimit = Math.max(
    1,
    Math.min(20, Math.floor(Number(formData.get("customerRequestLimit") ?? 1) || 1)),
  );

  if (!productId) {
    return { ok: false, error: "Product ID is required." };
  }

  await db.productSampleConfig.upsert({
    where: { shop_productId: { shop, productId } },
    create: {
      shop,
      productId,
      sampleEnabled,
      maxSampleQuantity,
      samplePrice,
      shippingFee,
      availableSampleStock,
      customerRequestLimit,
    },
    update: {
      sampleEnabled,
      maxSampleQuantity,
      samplePrice,
      shippingFee,
      availableSampleStock,
      customerRequestLimit,
    },
  });

  return { ok: true, productId };
};

type ProductFilter = "All" | "Enabled" | "Disabled";

export default function ProductsPage() {
  const { products } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<ProductFilter>("All");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [draftEnabled, setDraftEnabled] = useState(false);
  const [draftMaxQty, setDraftMaxQty] = useState(2);
  const [draftSamplePrice, setDraftSamplePrice] = useState(0);
  const [draftShippingFee, setDraftShippingFee] = useState(0);
  const [draftStock, setDraftStock] = useState(10);
  const [draftCustomerLimit, setDraftCustomerLimit] = useState(1);

  const isSaving = fetcher.state !== "idle";

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId],
  );

  const summary = useMemo(() => {
    const total = products.length;
    const enabled = products.filter((p) => p.sampleEnabled).length;
    return {
      total,
      enabled,
      disabled: total - enabled,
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
        q === "" || product.title.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [products, searchQuery, filter]);

  const handleToggleProduct = (product: StoreProduct) => {
    fetcher.submit(
      {
        productId: product.id,
        sampleEnabled: String(!product.sampleEnabled),
        maxSampleQuantity: String(product.maxSampleQuantity),
        samplePrice: String(product.samplePrice),
        shippingFee: String(product.shippingFee),
        availableSampleStock: String(product.availableSampleStock),
        customerRequestLimit: String(product.customerRequestLimit),
      },
      { method: "POST" },
    );
  };

  const openProductDrawer = (product: StoreProduct) => {
    setSelectedProductId(product.id);
    setDraftEnabled(product.sampleEnabled);
    setDraftMaxQty(product.maxSampleQuantity);
    setDraftSamplePrice(product.samplePrice);
    setDraftShippingFee(product.shippingFee);
    setDraftStock(product.availableSampleStock);
    setDraftCustomerLimit(product.customerRequestLimit);
  };

  const handleSaveDrawer = () => {
    if (!selectedProduct) return;
    const safeQty = Math.max(1, Math.min(20, Number(draftMaxQty) || 1));
    fetcher.submit(
      {
        productId: selectedProduct.id,
        sampleEnabled: String(draftEnabled),
        maxSampleQuantity: String(safeQty),
        samplePrice: String(Math.max(0, Number(draftSamplePrice) || 0)),
        shippingFee: String(Math.max(0, Number(draftShippingFee) || 0)),
        availableSampleStock: String(Math.max(0, Math.floor(Number(draftStock) || 0))),
        customerRequestLimit: String(
          Math.max(1, Math.min(20, Math.floor(Number(draftCustomerLimit) || 1))),
        ),
      },
      { method: "POST" },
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

      {isSaving && (
        <div className="sf-demo-banner" role="status">
          Saving product sample settings...
        </div>
      )}

      {!isSaving && fetcher.data?.ok && (
        <div className="sf-save-banner" role="status">
          Product sample setting saved to database.
        </div>
      )}

      {!isSaving && fetcher.data && !fetcher.data.ok && fetcher.data.error && (
        <div
          className="sf-demo-banner"
          role="alert"
          style={{ borderLeftColor: "#b42318", color: "#b42318" }}
        >
          {fetcher.data.error}
        </div>
      )}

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
              {products.length === 0
                ? "Add products to your Shopify store to configure sample requests."
                : "Try adjusting your product search or filter."}
            </p>
            {(searchQuery !== "" || filter !== "All") && (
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
            )}
          </div>
        ) : (
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Sample Stock</th>
                  <th>Sample Request Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="sf-product-cell">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt=""
                            className="sf-product-thumb"
                            style={{ objectFit: "cover" }}
                          />
                        ) : (
                          <span
                            className="sf-product-thumb"
                            style={{ backgroundColor: "#e8e4dc" }}
                            aria-hidden="true"
                          >
                            {product.title.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <span className="sf-customer-name">
                          {product.title}
                        </span>
                      </div>
                    </td>
                    <td>{product.productType}</td>
                    <td>{product.price}</td>
                    <td>{product.availableSampleStock}</td>
                    <td>
                      <div className="sf-status-toggle-wrap">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={product.sampleEnabled}
                          aria-label={`Toggle sample requests for ${product.title}`}
                          disabled={isSaving}
                          className={`sf-toggle-btn${
                            product.sampleEnabled ? " is-on" : ""
                          }`}
                          onClick={() => handleToggleProduct(product)}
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
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          className={
                            product.sampleEnabled
                              ? "sf-btn-secondary"
                              : "sf-btn-primary"
                          }
                          disabled={isSaving}
                          onClick={() => handleToggleProduct(product)}
                        >
                          {product.sampleEnabled
                            ? "Disable Sample"
                            : "Enable Sample"}
                        </button>
                        <button
                          type="button"
                          className="sf-btn-secondary"
                          onClick={() => openProductDrawer(product)}
                        >
                          Configure
                        </button>
                      </div>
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
                {selectedProduct.title}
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
                  <span className="sf-detail-label">Category</span>
                  <span className="sf-detail-value">
                    {selectedProduct.productType}
                  </span>
                </div>
                <div className="sf-detail-row">
                  <span className="sf-detail-label">Retail Price</span>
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
                <h3 className="sf-detail-heading">
                  Sample &amp; Merchant Protection
                </h3>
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
                    Maximum Sample Quantity per Request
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

                <div className="sf-field">
                  <label htmlFor="sf-sample-price" className="sf-field-label">
                    Sample Price ($0 = Free)
                  </label>
                  <input
                    id="sf-sample-price"
                    type="number"
                    min={0}
                    step="0.01"
                    className="sf-number-input"
                    value={draftSamplePrice}
                    onChange={(e) =>
                      setDraftSamplePrice(Number(e.target.value))
                    }
                  />
                </div>

                <div className="sf-field">
                  <label htmlFor="sf-shipping-fee" className="sf-field-label">
                    Shipping Fee ($)
                  </label>
                  <input
                    id="sf-shipping-fee"
                    type="number"
                    min={0}
                    step="0.01"
                    className="sf-number-input"
                    value={draftShippingFee}
                    onChange={(e) =>
                      setDraftShippingFee(Number(e.target.value))
                    }
                  />
                </div>

                <div className="sf-field">
                  <label htmlFor="sf-sample-stock" className="sf-field-label">
                    Available Sample Stock
                  </label>
                  <input
                    id="sf-sample-stock"
                    type="number"
                    min={0}
                    className="sf-number-input"
                    value={draftStock}
                    onChange={(e) => setDraftStock(Number(e.target.value))}
                  />
                </div>

                <div className="sf-field">
                  <label
                    htmlFor="sf-customer-limit"
                    className="sf-field-label"
                  >
                    Max Requests per Customer
                  </label>
                  <input
                    id="sf-customer-limit"
                    type="number"
                    min={1}
                    max={20}
                    className="sf-number-input"
                    value={draftCustomerLimit}
                    onChange={(e) =>
                      setDraftCustomerLimit(Number(e.target.value))
                    }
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
                  disabled={isSaving}
                  onClick={handleSaveDrawer}
                >
                  {isSaving ? "Saving..." : "Save"}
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
