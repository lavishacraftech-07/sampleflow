import { useState } from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { SampleFlowShell } from "../components/SampleFlowShell";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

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
  storeDisplayName: "SampleFlow Demo Store",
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

export default function SettingsPage() {
  const [settings, setSettings] =
    useState<AppSettingsState>(DEFAULT_APP_SETTINGS);
  const [savedNotice, setSavedNotice] = useState(false);

  const updateField = <K extends keyof AppSettingsState>(
    key: K,
    value: AppSettingsState[K],
  ) => {
    setSavedNotice(false);
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    setSavedNotice(true);
  };

  const handleReset = () => {
    setSettings(DEFAULT_APP_SETTINGS);
    setSavedNotice(false);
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
            onClick={handleReset}
          >
            Reset to Default
          </button>
          <button
            type="button"
            className="sf-btn-primary"
            onClick={handleSave}
          >
            Save Settings
          </button>
        </div>
      </div>

      <div className="sf-demo-banner">
        Temporary demo state: these settings are stored in React state for
        this session only and are not saved to a database.
      </div>

      {savedNotice && (
        <div className="sf-save-banner" role="status">
          Demo settings updated for this session.
        </div>
      )}

      <div className="sf-custom-stack">
        {/* General Settings */}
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

        {/* Notification Settings */}
        <section className="sf-card" aria-label="Notification settings">
          <div className="sf-card-header">
            <h2 className="sf-card-title">Notification Settings</h2>
          </div>
          <div className="sf-section-body">
            <div className="sf-demo-banner" style={{ marginBottom: 0 }}>
              Demo mode: notification toggles are for preview only and emails
              are not actually sent.
            </div>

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

        {/* Display Settings */}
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
