import { useEffect, useState, type FormEvent } from "react";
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

type ButtonSize = "Small" | "Medium" | "Large";
type ButtonAlignment = "Left" | "Center" | "Right";

interface CustomizationSettings {
  buttonText: string;
  buttonBgColor: string;
  buttonTextColor: string;
  buttonSize: ButtonSize;
  buttonAlignment: ButtonAlignment;
  popupHeading: string;
  popupDescription: string;
  popupBgColor: string;
  popupBorderRadius: number;
  showCloseButton: boolean;
  submitButtonText: string;
  successMessage: string;
  showCustomerMessage: boolean;
}

const DEFAULT_SETTINGS: CustomizationSettings = {
  buttonText: "Request a Sample",
  buttonBgColor: "#008060",
  buttonTextColor: "#ffffff",
  buttonSize: "Medium",
  buttonAlignment: "Left",
  popupHeading: "Request a Product Sample",
  popupDescription:
    "Enter your details below and we will review your sample request shortly.",
  popupBgColor: "#ffffff",
  popupBorderRadius: 12,
  showCloseButton: true,
  submitButtonText: "Submit Sample Request",
  successMessage: "Thank you! Your sample request has been received.",
  showCustomerMessage: true,
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const existing = await db.shopSettings.findUnique({
    where: { shop: session.shop },
  });

  if (!existing) {
    return { settings: DEFAULT_SETTINGS };
  }

  return {
    settings: {
      buttonText: existing.buttonText,
      buttonBgColor: existing.buttonBgColor,
      buttonTextColor: existing.buttonTextColor,
      buttonSize: existing.buttonSize as ButtonSize,
      buttonAlignment: existing.buttonAlignment as ButtonAlignment,
      popupHeading: existing.popupHeading,
      popupDescription: existing.popupDescription,
      popupBgColor: existing.popupBgColor,
      popupBorderRadius: existing.popupBorderRadius,
      showCloseButton: existing.showCloseButton,
      submitButtonText: existing.submitButtonText,
      successMessage: existing.successMessage,
      showCustomerMessage: existing.showCustomerMessage,
    },
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const formData = await request.formData();

  const data: CustomizationSettings = {
    buttonText: String(formData.get("buttonText") ?? DEFAULT_SETTINGS.buttonText),
    buttonBgColor: String(
      formData.get("buttonBgColor") ?? DEFAULT_SETTINGS.buttonBgColor,
    ),
    buttonTextColor: String(
      formData.get("buttonTextColor") ?? DEFAULT_SETTINGS.buttonTextColor,
    ),
    buttonSize: String(
      formData.get("buttonSize") ?? DEFAULT_SETTINGS.buttonSize,
    ) as ButtonSize,
    buttonAlignment: String(
      formData.get("buttonAlignment") ?? DEFAULT_SETTINGS.buttonAlignment,
    ) as ButtonAlignment,
    popupHeading: String(
      formData.get("popupHeading") ?? DEFAULT_SETTINGS.popupHeading,
    ),
    popupDescription: String(
      formData.get("popupDescription") ?? DEFAULT_SETTINGS.popupDescription,
    ),
    popupBgColor: String(
      formData.get("popupBgColor") ?? DEFAULT_SETTINGS.popupBgColor,
    ),
    popupBorderRadius: Math.max(
      0,
      Math.min(28, Number(formData.get("popupBorderRadius") ?? 12) || 0),
    ),
    showCloseButton: formData.get("showCloseButton") === "true",
    submitButtonText: String(
      formData.get("submitButtonText") ?? DEFAULT_SETTINGS.submitButtonText,
    ),
    successMessage: String(
      formData.get("successMessage") ?? DEFAULT_SETTINGS.successMessage,
    ),
    showCustomerMessage: formData.get("showCustomerMessage") === "true",
  };

  await db.shopSettings.upsert({
    where: { shop },
    create: { shop, ...data },
    update: data,
  });

  return { ok: true };
};

function getButtonPadding(size: ButtonSize): string {
  switch (size) {
    case "Small":
      return "7px 14px";
    case "Medium":
      return "10px 18px";
    case "Large":
      return "13px 24px";
  }
}

function getButtonFontSize(size: ButtonSize): string {
  switch (size) {
    case "Small":
      return "12px";
    case "Medium":
      return "14px";
    case "Large":
      return "15px";
  }
}

function getJustifyContent(alignment: ButtonAlignment): string {
  switch (alignment) {
    case "Left":
      return "flex-start";
    case "Center":
      return "center";
    case "Right":
      return "flex-end";
  }
}

export default function CustomizationPage() {
  const { settings: loadedSettings } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const [settings, setSettings] =
    useState<CustomizationSettings>(loadedSettings);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewSubmitted, setPreviewSubmitted] = useState(false);

  const isSaving = fetcher.state !== "idle";

  useEffect(() => {
    setSettings(loadedSettings);
  }, [loadedSettings]);

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) {
      setSavedNotice(true);
    }
  }, [fetcher.state, fetcher.data]);

  const updateField = <K extends keyof CustomizationSettings>(
    key: K,
    value: CustomizationSettings[K],
  ) => {
    setSavedNotice(false);
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistSettings = (next: CustomizationSettings) => {
    fetcher.submit(
      {
        buttonText: next.buttonText,
        buttonBgColor: next.buttonBgColor,
        buttonTextColor: next.buttonTextColor,
        buttonSize: next.buttonSize,
        buttonAlignment: next.buttonAlignment,
        popupHeading: next.popupHeading,
        popupDescription: next.popupDescription,
        popupBgColor: next.popupBgColor,
        popupBorderRadius: String(next.popupBorderRadius),
        showCloseButton: String(next.showCloseButton),
        submitButtonText: next.submitButtonText,
        successMessage: next.successMessage,
        showCustomerMessage: String(next.showCustomerMessage),
      },
      { method: "POST" },
    );
  };

  const handleSave = () => {
    persistSettings(settings);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    setPreviewSubmitted(false);
    persistSettings(DEFAULT_SETTINGS);
  };

  const handlePreviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPreviewSubmitted(true);
  };

  return (
    <SampleFlowShell activeSection="customization">
      <div className="sf-header-row">
        <div>
          <h1 className="sf-title">Customization</h1>
          <p className="sf-subtitle">
            Customize how the sample request experience appears on your
            storefront.
          </p>
        </div>

        <div className="sf-header-actions">
          <button
            type="button"
            className="sf-btn-secondary"
            disabled={isSaving}
            onClick={handleReset}
          >
            Reset to Default
          </button>
          <button
            type="button"
            className="sf-btn-primary"
            disabled={isSaving}
            onClick={handleSave}
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="sf-save-banner" role="status">
          Customization settings saved to database.
        </div>
      )}

      <div className="sf-custom-grid">
        <div className="sf-custom-stack">
          <section className="sf-card" aria-label="Button customization">
            <div className="sf-card-header">
              <h2 className="sf-card-title">Button Customization</h2>
            </div>
            <div className="sf-section-body">
              <div className="sf-form-group">
                <label htmlFor="sf-btn-text" className="sf-field-label">
                  Button Text
                </label>
                <input
                  id="sf-btn-text"
                  type="text"
                  className="sf-text-input"
                  value={settings.buttonText}
                  onChange={(e) => updateField("buttonText", e.target.value)}
                />
              </div>

              <div className="sf-form-row">
                <div className="sf-form-group">
                  <label htmlFor="sf-btn-bg" className="sf-field-label">
                    Background Color
                  </label>
                  <div className="sf-color-row">
                    <input
                      id="sf-btn-bg"
                      type="color"
                      className="sf-color-picker"
                      value={settings.buttonBgColor}
                      onChange={(e) =>
                        updateField("buttonBgColor", e.target.value)
                      }
                    />
                    <input
                      type="text"
                      className="sf-text-input"
                      value={settings.buttonBgColor}
                      onChange={(e) =>
                        updateField("buttonBgColor", e.target.value)
                      }
                      aria-label="Button background hex"
                    />
                  </div>
                </div>

                <div className="sf-form-group">
                  <label htmlFor="sf-btn-color" className="sf-field-label">
                    Text Color
                  </label>
                  <div className="sf-color-row">
                    <input
                      id="sf-btn-color"
                      type="color"
                      className="sf-color-picker"
                      value={settings.buttonTextColor}
                      onChange={(e) =>
                        updateField("buttonTextColor", e.target.value)
                      }
                    />
                    <input
                      type="text"
                      className="sf-text-input"
                      value={settings.buttonTextColor}
                      onChange={(e) =>
                        updateField("buttonTextColor", e.target.value)
                      }
                      aria-label="Button text hex"
                    />
                  </div>
                </div>
              </div>

              <div className="sf-form-row">
                <div className="sf-form-group">
                  <label htmlFor="sf-btn-size" className="sf-field-label">
                    Button Size
                  </label>
                  <select
                    id="sf-btn-size"
                    className="sf-select"
                    value={settings.buttonSize}
                    onChange={(e) =>
                      updateField("buttonSize", e.target.value as ButtonSize)
                    }
                  >
                    <option value="Small">Small</option>
                    <option value="Medium">Medium</option>
                    <option value="Large">Large</option>
                  </select>
                </div>

                <div className="sf-form-group">
                  <label htmlFor="sf-btn-align" className="sf-field-label">
                    Button Alignment
                  </label>
                  <select
                    id="sf-btn-align"
                    className="sf-select"
                    value={settings.buttonAlignment}
                    onChange={(e) =>
                      updateField(
                        "buttonAlignment",
                        e.target.value as ButtonAlignment,
                      )
                    }
                  >
                    <option value="Left">Left</option>
                    <option value="Center">Center</option>
                    <option value="Right">Right</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          <section className="sf-card" aria-label="Popup customization">
            <div className="sf-card-header">
              <h2 className="sf-card-title">Popup Customization</h2>
            </div>
            <div className="sf-section-body">
              <div className="sf-form-group">
                <label htmlFor="sf-popup-heading" className="sf-field-label">
                  Popup Heading
                </label>
                <input
                  id="sf-popup-heading"
                  type="text"
                  className="sf-text-input"
                  value={settings.popupHeading}
                  onChange={(e) => updateField("popupHeading", e.target.value)}
                />
              </div>

              <div className="sf-form-group">
                <label htmlFor="sf-popup-desc" className="sf-field-label">
                  Popup Description
                </label>
                <textarea
                  id="sf-popup-desc"
                  rows={2}
                  className="sf-textarea"
                  value={settings.popupDescription}
                  onChange={(e) =>
                    updateField("popupDescription", e.target.value)
                  }
                />
              </div>

              <div className="sf-form-row">
                <div className="sf-form-group">
                  <label htmlFor="sf-popup-bg" className="sf-field-label">
                    Popup Background Color
                  </label>
                  <div className="sf-color-row">
                    <input
                      id="sf-popup-bg"
                      type="color"
                      className="sf-color-picker"
                      value={settings.popupBgColor}
                      onChange={(e) =>
                        updateField("popupBgColor", e.target.value)
                      }
                    />
                    <input
                      type="text"
                      className="sf-text-input"
                      value={settings.popupBgColor}
                      onChange={(e) =>
                        updateField("popupBgColor", e.target.value)
                      }
                      aria-label="Popup background hex"
                    />
                  </div>
                </div>

                <div className="sf-form-group">
                  <label htmlFor="sf-popup-radius" className="sf-field-label">
                    Border Radius (px)
                  </label>
                  <input
                    id="sf-popup-radius"
                    type="number"
                    min={0}
                    max={28}
                    className="sf-number-input"
                    value={settings.popupBorderRadius}
                    onChange={(e) =>
                      updateField(
                        "popupBorderRadius",
                        Math.max(0, Math.min(28, Number(e.target.value) || 0)),
                      )
                    }
                  />
                </div>
              </div>

              <div className="sf-detail-row">
                <span className="sf-field-label">Show Close Button</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.showCloseButton}
                  className={`sf-toggle-btn${
                    settings.showCloseButton ? " is-on" : ""
                  }`}
                  onClick={() =>
                    updateField("showCloseButton", !settings.showCloseButton)
                  }
                >
                  <span className="sf-toggle-knob" />
                </button>
              </div>
            </div>
          </section>

          <section className="sf-card" aria-label="Form customization">
            <div className="sf-card-header">
              <h2 className="sf-card-title">Form Customization</h2>
            </div>
            <div className="sf-section-body">
              <div className="sf-form-group">
                <label htmlFor="sf-submit-text" className="sf-field-label">
                  Submit Button Text
                </label>
                <input
                  id="sf-submit-text"
                  type="text"
                  className="sf-text-input"
                  value={settings.submitButtonText}
                  onChange={(e) =>
                    updateField("submitButtonText", e.target.value)
                  }
                />
              </div>

              <div className="sf-form-group">
                <label htmlFor="sf-success-msg" className="sf-field-label">
                  Success Message
                </label>
                <textarea
                  id="sf-success-msg"
                  rows={2}
                  className="sf-textarea"
                  value={settings.successMessage}
                  onChange={(e) =>
                    updateField("successMessage", e.target.value)
                  }
                />
              </div>

              <div className="sf-detail-row">
                <span className="sf-field-label">
                  Show Optional Customer Message Field
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.showCustomerMessage}
                  className={`sf-toggle-btn${
                    settings.showCustomerMessage ? " is-on" : ""
                  }`}
                  onClick={() =>
                    updateField(
                      "showCustomerMessage",
                      !settings.showCustomerMessage,
                    )
                  }
                >
                  <span className="sf-toggle-knob" />
                </button>
              </div>
            </div>
          </section>
        </div>

        <aside className="sf-preview-sticky" aria-label="Storefront live preview">
          <div className="sf-card">
            <div className="sf-card-header">
              <h2 className="sf-card-title">Live Storefront Preview</h2>
            </div>
            <div className="sf-preview-storefront">
              <div className="sf-preview-product">
                <div className="sf-preview-img">
                  Organic Linen Fabric — Swatch Preview
                </div>
                <div>
                  <h3 className="sf-preview-title">
                    Organic Linen Fabric (Oatmeal)
                  </h3>
                  <p className="sf-preview-price">$36.00 / yd</p>
                  <p className="sf-preview-desc">
                    Breathable European flax linen ideal for upholstery,
                    drapery, and interior styling.
                  </p>
                </div>

                <div
                  className="sf-preview-btn-wrap"
                  style={{
                    justifyContent: getJustifyContent(
                      settings.buttonAlignment,
                    ),
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewSubmitted(false);
                      setIsPreviewOpen(true);
                    }}
                    style={{
                      backgroundColor: settings.buttonBgColor,
                      color: settings.buttonTextColor,
                      padding: getButtonPadding(settings.buttonSize),
                      fontSize: getButtonFontSize(settings.buttonSize),
                      fontWeight: 600,
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                  >
                    {settings.buttonText || "Request a Sample"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {isPreviewOpen && (
        <div
          className="sf-preview-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sf-preview-modal-title"
          onClick={() => setIsPreviewOpen(false)}
        >
          <div
            className="sf-preview-modal"
            style={{
              backgroundColor: settings.popupBgColor,
              borderRadius: `${settings.popupBorderRadius}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sf-preview-modal-head">
              <div>
                <h2 id="sf-preview-modal-title" className="sf-drawer-title">
                  {settings.popupHeading}
                </h2>
                <p className="sf-subtitle" style={{ marginTop: "4px" }}>
                  {settings.popupDescription}
                </p>
              </div>
              {settings.showCloseButton && (
                <button
                  type="button"
                  className="sf-drawer-close"
                  onClick={() => setIsPreviewOpen(false)}
                >
                  Close
                </button>
              )}
            </div>

            {previewSubmitted ? (
              <div className="sf-save-banner" style={{ marginBottom: 0 }}>
                {settings.successMessage}
              </div>
            ) : (
              <form
                onSubmit={handlePreviewSubmit}
                className="sf-custom-stack"
                style={{ gap: "12px" }}
              >
                <div className="sf-form-group">
                  <label htmlFor="sf-prev-name" className="sf-field-label">
                    Customer Name
                  </label>
                  <input
                    id="sf-prev-name"
                    type="text"
                    required
                    className="sf-text-input"
                    placeholder="Elena Rostova"
                  />
                </div>
                <div className="sf-form-group">
                  <label htmlFor="sf-prev-email" className="sf-field-label">
                    Email
                  </label>
                  <input
                    id="sf-prev-email"
                    type="email"
                    required
                    className="sf-text-input"
                    placeholder="elena@example.com"
                  />
                </div>
                <div className="sf-form-group">
                  <label htmlFor="sf-prev-qty" className="sf-field-label">
                    Sample Quantity
                  </label>
                  <input
                    id="sf-prev-qty"
                    type="number"
                    min={1}
                    max={5}
                    defaultValue={1}
                    className="sf-number-input"
                  />
                </div>

                {settings.showCustomerMessage && (
                  <div className="sf-form-group">
                    <label htmlFor="sf-prev-msg" className="sf-field-label">
                      Message (Optional)
                    </label>
                    <textarea
                      id="sf-prev-msg"
                      rows={2}
                      className="sf-textarea"
                      placeholder="Any project notes or color preferences..."
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="sf-btn-primary"
                  style={{
                    backgroundColor: settings.buttonBgColor,
                    color: settings.buttonTextColor,
                    borderColor: settings.buttonBgColor,
                    padding: "10px 16px",
                  }}
                >
                  {settings.submitButtonText || "Submit Sample Request"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </SampleFlowShell>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
