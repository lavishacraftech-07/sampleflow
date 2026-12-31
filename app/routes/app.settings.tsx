import { useEffect, useState } from "react";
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

type DefaultRequestStatus = "Pending" | "Approved" | "Rejected";
type DateFormatOption = "MMM DD, YYYY" | "DD/MM/YYYY" | "YYYY-MM-DD";
type CurrencyFormatOption = "USD ($)" | "EUR (€)" | "GBP (£)" | "INR (₹)";

interface AppSettingsState {
  storeDisplayName: string;
  defaultStatus: DefaultRequestStatus;
  maxSampleQuantity: number;
  sampleRequestsEnabled: boolean;
  notifyNewRequest: boolean;
  notifyApprovedRequest: boolean;
  notifyRejectedRequest: boolean;
  dateFormat: DateFormatOption;
  currencyFormat: CurrencyFormatOption;
  showConfirmationMessages: boolean;
}

const DEFAULT_APP_SETTINGS: AppSettingsState = {
  storeDisplayName: "SampleFlow Store",
  defaultStatus: "Pending",
  maxSampleQuantity: 3,
  sampleRequestsEnabled: true,
  notifyNewRequest: true,
  notifyApprovedRequest: true,
  notifyRejectedRequest: false,
  dateFormat: "MMM DD, YYYY",
  currencyFormat: "USD ($)",
  showConfirmationMessages: true,
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const existing = await db.shopSettings.findUnique({
    where: { shop: session.shop },
  });

  if (!existing) {
    return { settings: DEFAULT_APP_SETTINGS };
  }

  return {
    settings: {
      storeDisplayName: existing.storeDisplayName,
      defaultStatus: existing.defaultStatus as DefaultRequestStatus,
      maxSampleQuantity: existing.maxSampleQuantity,
      sampleRequestsEnabled: existing.sampleRequestsEnabled,
      notifyNewRequest: existing.notifyNewRequest,
      notifyApprovedRequest: existing.notifyApprovedRequest,
      notifyRejectedRequest: existing.notifyRejectedRequest,
      dateFormat: existing.dateFormat as DateFormatOption,
      currencyFormat: existing.currencyFormat as CurrencyFormatOption,
      showConfirmationMessages: existing.showConfirmationMessages,
    },
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const formData = await request.formData();

  const data: AppSettingsState = {
    storeDisplayName: String(
      formData.get("storeDisplayName") ?? DEFAULT_APP_SETTINGS.storeDisplayName,
    ),
    defaultStatus: String(
      formData.get("defaultStatus") ?? DEFAULT_APP_SETTINGS.defaultStatus,
    ) as DefaultRequestStatus,
    maxSampleQuantity: Math.max(
      1,
      Math.min(20, Number(formData.get("maxSampleQuantity") ?? 3) || 1),
    ),
    sampleRequestsEnabled: formData.get("sampleRequestsEnabled") === "true",
    notifyNewRequest: formData.get("notifyNewRequest") === "true",
    notifyApprovedRequest: formData.get("notifyApprovedRequest") === "true",
    notifyRejectedRequest: formData.get("notifyRejectedRequest") === "true",
    dateFormat: String(
      formData.get("dateFormat") ?? DEFAULT_APP_SETTINGS.dateFormat,
    ) as DateFormatOption,
    currencyFormat: String(
      formData.get("currencyFormat") ?? DEFAULT_APP_SETTINGS.currencyFormat,
    ) as CurrencyFormatOption,
    showConfirmationMessages:
      formData.get("showConfirmationMessages") === "true",
  };

  await db.shopSettings.upsert({
    where: { shop },
    create: { shop, ...data },
    update: data,
  });

  return { ok: true };
};

export default function SettingsPage() {
  const { settings: loadedSettings } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const [settings, setSettings] = useState<AppSettingsState>(loadedSettings);
  const [savedNotice, setSavedNotice] = useState(false);

  const isSaving = fetcher.state !== "idle";

  useEffect(() => {
    setSettings(loadedSettings);
  }, [loadedSettings]);

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) {
      setSavedNotice(true);
    }
  }, [fetcher.state, fetcher.data]);

  const updateField = <K extends keyof AppSettingsState>(
    key: K,
    value: AppSettingsState[K],
  ) => {
    setSavedNotice(false);
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistSettings = (next: AppSettingsState) => {
    fetcher.submit(
      {
        storeDisplayName: next.storeDisplayName,
        defaultStatus: next.defaultStatus,
        maxSampleQuantity: String(next.maxSampleQuantity),
        sampleRequestsEnabled: String(next.sampleRequestsEnabled),
        notifyNewRequest: String(next.notifyNewRequest),
        notifyApprovedRequest: String(next.notifyApprovedRequest),
        notifyRejectedRequest: String(next.notifyRejectedRequest),
        dateFormat: next.dateFormat,
        currencyFormat: next.currencyFormat,
        showConfirmationMessages: String(next.showConfirmationMessages),
      },
      { method: "POST" },
    );
  };

  const handleSave = () => {
    persistSettings(settings);
  };

  const handleReset = () => {
    setSettings(DEFAULT_APP_SETTINGS);
    persistSettings(DEFAULT_APP_SETTINGS);
  };

  return (
    <SampleFlowShell activeSection="settings">
      <div className="sf-header-row">
        <div>
          <h1 className="sf-title">Settings</h1>
          <p className="sf-subtitle">
            Manage your SampleFlow app preferences.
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
            {isSaving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="sf-save-banner" role="status">
          Settings saved to database.
        </div>
      )}

      <div className="sf-custom-stack">
        <section className="sf-card" aria-label="General settings">
          <div className="sf-card-header">
            <h2 className="sf-card-title">General Settings</h2>
          </div>
          <div className="sf-section-body">
            <div className="sf-form-group">
              <label htmlFor="sf-store-name" className="sf-field-label">
                Store Display Name
              </label>
              <input
                id="sf-store-name"
                type="text"
                className="sf-text-input"
                value={settings.storeDisplayName}
                onChange={(e) =>
                  updateField("storeDisplayName", e.target.value)
                }
              />
            </div>

            <div className="sf-form-row">
              <div className="sf-form-group">
                <label htmlFor="sf-default-status" className="sf-field-label">
                  Default Sample Request Status
                </label>
                <select
                  id="sf-default-status"
                  className="sf-select"
                  value={settings.defaultStatus}
                  onChange={(e) =>
                    updateField(
                      "defaultStatus",
                      e.target.value as DefaultRequestStatus,
                    )
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="sf-form-group">
                <label htmlFor="sf-max-qty" className="sf-field-label">
                  Maximum Sample Quantity per Request
                </label>
                <input
                  id="sf-max-qty"
                  type="number"
                  min={1}
                  max={20}
                  className="sf-number-input"
                  value={settings.maxSampleQuantity}
                  onChange={(e) =>
                    updateField(
                      "maxSampleQuantity",
                      Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                    )
                  }
                />
              </div>
            </div>

            <div className="sf-detail-row">
              <span className="sf-field-label">
                Enable Sample Requests Globally
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.sampleRequestsEnabled}
                className={`sf-toggle-btn${
                  settings.sampleRequestsEnabled ? " is-on" : ""
                }`}
                onClick={() =>
                  updateField(
                    "sampleRequestsEnabled",
                    !settings.sampleRequestsEnabled,
                  )
                }
              >
                <span className="sf-toggle-knob" />
              </button>
            </div>
          </div>
        </section>

        <section className="sf-card" aria-label="Notification settings">
          <div className="sf-card-header">
            <h2 className="sf-card-title">Notification Settings</h2>
          </div>
          <div className="sf-section-body">
            <div className="sf-detail-row">
              <span className="sf-field-label">
                New Sample Request Notifications
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.notifyNewRequest}
                className={`sf-toggle-btn${
                  settings.notifyNewRequest ? " is-on" : ""
                }`}
                onClick={() =>
                  updateField("notifyNewRequest", !settings.notifyNewRequest)
                }
              >
                <span className="sf-toggle-knob" />
              </button>
            </div>

            <div className="sf-detail-row">
              <span className="sf-field-label">
                Approved Request Notifications
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.notifyApprovedRequest}
                className={`sf-toggle-btn${
                  settings.notifyApprovedRequest ? " is-on" : ""
                }`}
                onClick={() =>
                  updateField(
                    "notifyApprovedRequest",
                    !settings.notifyApprovedRequest,
                  )
                }
              >
                <span className="sf-toggle-knob" />
              </button>
            </div>

            <div className="sf-detail-row">
              <span className="sf-field-label">
                Rejected Request Notifications
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.notifyRejectedRequest}
                className={`sf-toggle-btn${
                  settings.notifyRejectedRequest ? " is-on" : ""
                }`}
                onClick={() =>
                  updateField(
                    "notifyRejectedRequest",
                    !settings.notifyRejectedRequest,
                  )
                }
              >
                <span className="sf-toggle-knob" />
              </button>
            </div>
          </div>
        </section>

        <section className="sf-card" aria-label="Display settings">
          <div className="sf-card-header">
            <h2 className="sf-card-title">Display Settings</h2>
          </div>
          <div className="sf-section-body">
            <div className="sf-form-row">
              <div className="sf-form-group">
                <label htmlFor="sf-date-format" className="sf-field-label">
                  Date Format
                </label>
                <select
                  id="sf-date-format"
                  className="sf-select"
                  value={settings.dateFormat}
                  onChange={(e) =>
                    updateField(
                      "dateFormat",
                      e.target.value as DateFormatOption,
                    )
                  }
                >
                  <option value="MMM DD, YYYY">MMM DD, YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>

              <div className="sf-form-group">
                <label htmlFor="sf-currency-format" className="sf-field-label">
                  Currency Display Format
                </label>
                <select
                  id="sf-currency-format"
                  className="sf-select"
                  value={settings.currencyFormat}
                  onChange={(e) =>
                    updateField(
                      "currencyFormat",
                      e.target.value as CurrencyFormatOption,
                    )
                  }
                >
                  <option value="USD ($)">USD ($)</option>
                  <option value="EUR (€)">EUR (€)</option>
                  <option value="GBP (£)">GBP (£)</option>
                  <option value="INR (₹)">INR (₹)</option>
                </select>
              </div>
            </div>

            <div className="sf-detail-row">
              <span className="sf-field-label">
                Enable Confirmation Messages
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showConfirmationMessages}
                className={`sf-toggle-btn${
                  settings.showConfirmationMessages ? " is-on" : ""
                }`}
                onClick={() =>
                  updateField(
                    "showConfirmationMessages",
                    !settings.showConfirmationMessages,
                  )
                }
              >
                <span className="sf-toggle-knob" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </SampleFlowShell>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
