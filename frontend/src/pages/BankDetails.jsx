import React, { useEffect, useState } from "react";
import {
  ChevronsRight,
  CreditCard,
  Eye,
  EyeOff,
  Landmark,
  Layers,
  Link2,
  MapPin,
  Save,
  ShieldCheck,
  UserRound
} from "lucide-react";
import api from "../services/api";
import "./BankDetails.css";
import campusImage from "../public/Indira University Campus Entrance.png";

const initialForm = {
  accountHolderName: "",
  bankName: "",
  accountNumber: "",
  ifscCode: "",
  branchName: "",
  accountType: "",
  upiId: ""
};

/* One field = icon tile + label + control */
function BankField({ icon: Icon, label, full = false, children }) {
  return (
    <div className={`bank-field ${full ? "bank-field-full" : ""}`}>
      <span className="bank-field-icon">
        <Icon size={22} strokeWidth={1.8} />
      </span>

      <label className="bank-field-body">
        <span className="bank-field-label">{label}</span>
        {children}
      </label>
    </div>
  );
}

export default function BankDetails() {
  const [form, setForm] = useState(initialForm);
  const [showAccount, setShowAccount] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadBankDetails();
  }, []);

  async function loadBankDetails() {
    try {
      setLoading(true);

      const response = await api.get("/students/me/bank-details");

      setForm({
        ...initialForm,
        ...(response.data.bankDetails || {})
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load bank details"
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(field, value) {
    setForm(current => ({
      ...current,
      [field]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");
    setSaving(true);

    try {
      const response = await api.put(
        "/students/me/bank-details",
        form
      );

      setForm({
        ...initialForm,
        ...(response.data.bankDetails || {})
      });

      setMessage(
        response.data.message ||
        "Bank details saved successfully"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save bank details"
      );
    } finally {
      setSaving(false);
    }
  }

  function maskedAccountNumber() {
    if (!form.accountNumber) return "";

    if (showAccount) {
      return form.accountNumber;
    }

    if (form.accountNumber.length <= 4) {
      return "•".repeat(form.accountNumber.length);
    }

    return `${"•".repeat(
      form.accountNumber.length - 4
    )}${form.accountNumber.slice(-4)}`;
  }

  const hero = (
    <header className="bank-hero">
      <img
        className="bank-hero-image"
        src={campusImage}
        alt=""
        aria-hidden="true"
      />
      <div className="bank-hero-overlay" />

      <div className="bank-hero-content">
        <div className="bank-hero-icon">
          <Landmark size={46} strokeWidth={1.8} />
        </div>

        <div className="bank-hero-copy">
          <span className="bank-hero-kicker">Student Services</span>
          <h1>Bank Details</h1>
          <p>
            Maintain your bank account information for university records.
          </p>
        </div>
      </div>
    </header>
  );

  if (loading) {
    return (
      <section className="bank-page">
        {hero}

        <div className="bank-loading">
          <div className="bank-spinner" />
          <span>Loading your bank information...</span>
        </div>
      </section>
    );
  }

  return (
    <section className="bank-page">
      {hero}

      {message && (
        <div className="bank-alert bank-success" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="bank-alert bank-error" role="alert">
          {error}
        </div>
      )}

      <div className="bank-card">
        <div className="bank-card-header">
          <div className="bank-card-title">
            <span className="bank-card-title-icon">
              <Landmark size={24} strokeWidth={1.8} />
            </span>

            <div>
              <h2>Account Information</h2>
              <p>Your registered bank account details</p>
            </div>
          </div>

          <div className="bank-security">
            <ShieldCheck size={20} />
            <span>Protected</span>
          </div>
        </div>

        <form className="bank-form" onSubmit={handleSubmit}>
          <BankField icon={UserRound} label="Account Holder Name">
            <input
              className="bank-input"
              type="text"
              value={form.accountHolderName}
              onChange={event =>
                updateField("accountHolderName", event.target.value)
              }
              placeholder="Enter account holder name"
            />
          </BankField>

          <BankField icon={Landmark} label="Bank Name">
            <input
              className="bank-input"
              type="text"
              value={form.bankName}
              onChange={event =>
                updateField("bankName", event.target.value)
              }
              placeholder="Enter bank name"
            />
          </BankField>

          <BankField icon={CreditCard} label="Account Number">
            <div className="bank-account-input">
              <input
                className="bank-input"
                type="text"
                inputMode="numeric"
                value={
                  showAccount
                    ? form.accountNumber
                    : maskedAccountNumber()
                }
                onChange={event => {
                  const value = event.target.value.replace(/\D/g, "");
                  updateField("accountNumber", value);
                }}
                onFocus={() => setShowAccount(true)}
                placeholder="Enter account number"
              />

              <button
                type="button"
                className="bank-eye-btn"
                onClick={() => setShowAccount(current => !current)}
                aria-label={
                  showAccount
                    ? "Hide account number"
                    : "Show account number"
                }
              >
                {showAccount ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </BankField>

          <BankField icon={Link2} label="IFSC Code">
            <input
              className="bank-input"
              type="text"
              value={form.ifscCode}
              maxLength={11}
              onChange={event =>
                updateField(
                  "ifscCode",
                  event.target.value.toUpperCase().replace(/\s/g, "")
                )
              }
              placeholder="Example: SBIN0001234"
            />
          </BankField>

          <BankField icon={MapPin} label="Branch Name">
            <input
              className="bank-input"
              type="text"
              value={form.branchName}
              onChange={event =>
                updateField("branchName", event.target.value)
              }
              placeholder="Enter branch name"
            />
          </BankField>

          <BankField icon={Layers} label="Account Type">
            <select
              className="bank-input bank-select"
              value={form.accountType}
              onChange={event =>
                updateField("accountType", event.target.value)
              }
            >
              <option value="">Select account type</option>
              <option value="Savings">Savings</option>
              <option value="Current">Current</option>
              <option value="Other">Other</option>
            </select>
          </BankField>

          <BankField icon={ChevronsRight} label="UPI ID" full>
            <input
              className="bank-input"
              type="text"
              value={form.upiId}
              onChange={event =>
                updateField("upiId", event.target.value)
              }
              placeholder="example@upi"
            />
          </BankField>

          <div className="bank-actions">
            <button
              type="submit"
              className="bank-save-btn"
              disabled={saving}
            >
              <Save size={19} />
              {saving ? "Saving..." : "Save Bank Details"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}