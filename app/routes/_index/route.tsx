import type { LoaderFunctionArgs } from "react-router";
import { redirect, Form, useLoaderData } from "react-router";
import { login } from "../../shopify.server";
import styles from "./styles.module.css";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);

  if (url.searchParams.get("shop")) {
    throw redirect(`/app?${url.searchParams.toString()}`);
  }

  return { showForm: Boolean(login) };
};

export default function Index() {
  const { showForm } = useLoaderData<typeof loader>();

  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <a href="/" className={styles.brand}>
            <span className={styles.brandMark}>SF</span>
            <span className={styles.brandName}>SampleFlow</span>
          </a>
          <div className={styles.navLinks}>
            <a href="#features" className={styles.navLink}>
              Features
            </a>
            <a href="#how-it-works" className={styles.navLink}>
              How It Works
            </a>
            <a href="#pricing" className={styles.navLink}>
              Pricing
            </a>
            <a href="#faq" className={styles.navLink}>
              FAQ
            </a>
          </div>
        </div>
      </nav>

      <section className={styles.hero}>
        <div className={styles.container}>
          <div className={styles.heroGrid}>
            <div>
              <span className={styles.badge}>Built for Shopify Merchants</span>
              <h1 className={styles.heading}>Make Product Sampling Simple.</h1>
              <p className={styles.subtitle}>
                Let customers request fabric swatches, tile samples, and
                product trials directly from your storefront—while you approve,
                track, and manage every request inside Shopify Admin.
              </p>

              {showForm && (
                <div className={styles.authCard}>
                  <Form className={styles.form} method="post" action="/auth/login">
                    <label className={styles.label}>
                      <span>Shopify Store Domain</span>
                      <input
                        className={styles.input}
                        type="text"
                        name="shop"
                        placeholder="your-store.myshopify.com"
                        required
                      />
                      <span className={styles.hint}>
                        e.g. my-shop-domain.myshopify.com
                      </span>
                    </label>
                    <button className={styles.primaryBtn} type="submit">
                      Get Started with Shopify
                    </button>
                  </Form>
                </div>
              )}

              <a href="#features" className={styles.secondaryBtn}>
                Explore Features
              </a>
            </div>

            <div className={styles.workflowCard} aria-label="SampleFlow workflow preview">
              <div className={styles.workflowHeader}>
                <span>SampleFlow — Request Queue Preview</span>
                <span className={styles.workflowStatus}>Shopify Embedded</span>
              </div>
              <div className={styles.workflowList}>
                <div className={styles.workflowRow}>
                  <div>
                    <div className={styles.workflowProduct}>
                      Organic Linen Fabric
                    </div>
                    <div className={styles.workflowMeta}>
                      Elena Rostova · Oatmeal · Qty 2
                    </div>
                  </div>
                  <span className={styles.pillPending}>Pending</span>
                </div>
                <div className={styles.workflowRow}>
                  <div>
                    <div className={styles.workflowProduct}>
                      Matte Ceramic Tile
                    </div>
                    <div className={styles.workflowMeta}>
                      Marcus Vance · Charcoal · Qty 1
                    </div>
                  </div>
                  <span className={styles.pillApproved}>Approved</span>
                </div>
                <div className={styles.workflowRow}>
                  <div>
                    <div className={styles.workflowProduct}>
                      Botanical Wallpaper
                    </div>
                    <div className={styles.workflowMeta}>
                      Priya Nair · Olive · Qty 3
                    </div>
                  </div>
                  <span className={styles.pillApproved}>Approved</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className={styles.sectionAlt}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>
            Everything you need for product sampling
          </h2>
          <p className={styles.sectionSub}>
            Designed for merchants selling textiles, tiles, wallpaper, flooring,
            and custom materials.
          </p>
          <div className={styles.grid3}>
            <div className={styles.card}>
              <div className={styles.iconBox}>01</div>
              <h3 className={styles.cardTitle}>Storefront App Block</h3>
              <p className={styles.cardText}>
                Add a customizable Request a Sample button and popup modal to
                any product page using Shopify Online Store 2.0.
              </p>
            </div>
            <div className={styles.card}>
              <div className={styles.iconBox}>02</div>
              <h3 className={styles.cardTitle}>Centralized Request Queue</h3>
              <p className={styles.cardText}>
                Review customer details, shipping addresses, and requested
                variants, then approve, reject, or mark as shipped in one click.
              </p>
            </div>
            <div className={styles.card}>
              <div className={styles.iconBox}>03</div>
              <h3 className={styles.cardTitle}>Per-Product Controls</h3>
              <p className={styles.cardText}>
                Enable or disable sample requests per product and set maximum
                sample quantities to protect your inventory.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className={styles.section}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>How It Works</h2>
          <p className={styles.sectionSub}>
            Launch product sampling on your Shopify store in three simple steps.
          </p>
          <div className={styles.grid3}>
            <div className={styles.card}>
              <div className={styles.iconBox}>1</div>
              <h3 className={styles.cardTitle}>Connect Your Store</h3>
              <p className={styles.cardText}>
                Install SampleFlow from Shopify and choose which products are
                eligible for sample requests.
              </p>
            </div>
            <div className={styles.card}>
              <div className={styles.iconBox}>2</div>
              <h3 className={styles.cardTitle}>Customize &amp; Publish</h3>
              <p className={styles.cardText}>
                Style the Request a Sample button and popup to match your brand,
                then add the app block in Theme Editor.
              </p>
            </div>
            <div className={styles.card}>
              <div className={styles.iconBox}>3</div>
              <h3 className={styles.cardTitle}>Approve &amp; Fulfill</h3>
              <p className={styles.cardText}>
                Receive verified customer requests in your dashboard and track
                them from Pending to Shipped and Completed.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className={styles.sectionAlt}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Simple, Transparent Pricing</h2>
          <p className={styles.sectionSub}>
            Start free and scale as your sample program grows.
          </p>
          <div className={styles.grid3}>
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Free</h3>
              <div className={styles.price}>
                $0 <span>/ month</span>
              </div>
              <ul className={styles.planList}>
                <li>Up to 25 sample requests / month</li>
                <li>Storefront Request a Sample block</li>
                <li>Basic status management</li>
              </ul>
            </div>
            <div className={`${styles.card} ${styles.cardFeatured}`}>
              <span className={styles.badge}>Recommended</span>
              <h3 className={styles.cardTitle}>Pro</h3>
              <div className={styles.price}>
                $49 <span>/ month</span>
              </div>
              <ul className={styles.planList}>
                <li>Up to 500 sample requests / month</li>
                <li>Full button &amp; popup customization</li>
                <li>Per-product quantity limits</li>
              </ul>
            </div>
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Business</h3>
              <div className={styles.price}>
                $99 <span>/ month</span>
              </div>
              <ul className={styles.planList}>
                <li>Unlimited sample requests</li>
                <li>Priority Shopify support</li>
                <li>Multi-variant &amp; team workflows</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className={styles.section}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
          <p className={styles.sectionSub}>
            Quick answers for Shopify merchants getting started with SampleFlow.
          </p>
          <div className={styles.faqGrid}>
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>
                Does it work with Online Store 2.0 themes?
              </h3>
              <p className={styles.cardText}>
                Yes. SampleFlow includes a native Shopify Theme App Extension
                block you can place on any product template.
              </p>
            </div>
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>
                Can I limit how many samples a customer requests?
              </h3>
              <p className={styles.cardText}>
                Yes. You can set global defaults in Settings and override limits
                per product in the Products tab.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>SampleFlow — Product Sample Management for Shopify</span>
          <span>Built with Shopify App Bridge &amp; React Router</span>
        </div>
      </footer>
    </div>
  );
}
