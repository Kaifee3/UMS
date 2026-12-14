import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  IndianRupee,
  Info,
  Search,
  Wallet,
  WalletCards,
  X
} from "lucide-react";

import api from "../services/api";
import "./StudentFees.css";
import campusImage from "../public/Indira University Campus Entrance.png";

/* ---------- helpers ---------- */

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function humanize(key) {
  return String(key)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, letter => letter.toUpperCase());
}

/* Reads the fee breakdown from whichever field your API uses */
function getParticulars(fee) {
  const raw =
    fee.breakdown ??
    fee.feeBreakdown ??
    fee.components ??
    fee.particulars ??
    fee.feeHeads ??
    fee.items ??
    fee.feeStructure?.breakdown ??
    [];

  let list = [];

  if (Array.isArray(raw)) {
    list = raw.map(item => ({
      name:
        item.name ||
        item.title ||
        item.particular ||
        item.head ||
        item.label ||
        "Fee",
      amount: Number(item.amount ?? item.fee ?? item.value ?? 0),
      status: item.status || ""
    }));
  } else if (raw && typeof raw === "object") {
    list = Object.entries(raw).map(([key, value]) => ({
      name: humanize(key),
      amount: Number(
        typeof value === "object" ? value?.amount : value
      ) || 0,
      status: typeof value === "object" ? value?.status || "" : ""
    }));
  }

  return list;
}

/* Marks each particular Paid / Partial / Pending by applying the paid amount in order */
function withStatus(items, paid) {
  let remaining = paid;

  return items.map(item => {
    if (item.status) {
      const text = String(item.status).toLowerCase();
      return {
        ...item,
        status: text.includes("paid") && !text.includes("un")
          ? "Paid"
          : text.includes("part")
          ? "Partial"
          : "Pending"
      };
    }

    const covered = Math.min(remaining, item.amount);
    remaining -= covered;

    let status = "Pending";

    if (item.amount > 0 && covered >= item.amount) {
      status = "Paid";
    } else if (covered > 0) {
      status = "Partial";
    }

    return { ...item, status };
  });
}

const importantNotes = [
  "Fees once paid are non-refundable.",
  "Make payments before the due date to avoid late fees.",
  "Contact the accounts department for any fee related queries.",
  "Keep a copy of the payment receipt for future reference."
];

/* ---------- page ---------- */

export default function StudentFees() {
  const [structures, setStructures] = useState([]);
  const [myFees, setMyFees] = useState([]);

  const [stream, setStream] = useState("");
  const [branch, setBranch] = useState("");
  const [academicYear, setAcademicYear] = useState("");

  const [activeFeeId, setActiveFeeId] = useState("");
  const [selectedFee, setSelectedFee] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");

  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [paying, setPaying] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!selectedFee) return undefined;

    function onKey(event) {
      if (event.key === "Escape") {
        setSelectedFee(null);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedFee]);

  async function loadData() {
    try {
      setLoading(true);

      const [structureResponse, myFeeResponse] = await Promise.all([
        api.get("/fees/structures"),
        api.get("/fees/me")
      ]);

      setStructures(structureResponse.data.fees || []);
      setMyFees(myFeeResponse.data.fees || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load fees"
      );
    } finally {
      setLoading(false);
    }
  }

  const streams = useMemo(
    () => [...new Set(structures.map(fee => fee.stream))],
    [structures]
  );

  const branches = useMemo(
    () => [
      ...new Set(
        structures
          .filter(fee => !stream || fee.stream === stream)
          .map(fee => fee.branch)
      )
    ],
    [structures, stream]
  );

  const years = useMemo(
    () => [
      ...new Set(
        structures
          .filter(
            fee =>
              (!stream || fee.stream === stream) &&
              (!branch || fee.branch === branch)
          )
          .map(fee => fee.academicYear)
      )
    ],
    [structures, stream, branch]
  );

  const matchingStructures = useMemo(
    () =>
      structures.filter(
        fee =>
          fee.stream === stream &&
          fee.branch === branch &&
          fee.academicYear === academicYear
      ),
    [structures, stream, branch, academicYear]
  );

  const activeFee =
    myFees.find(fee => fee._id === activeFeeId) || myFees[0] || null;

  async function assignFee() {
    const fee = matchingStructures[0];

    if (!fee) {
      setError("Please select a valid stream, branch and academic year.");
      return;
    }

    try {
      setAssigning(true);
      setError("");
      setMessage("");

      await api.post("/fees/assign", { feeStructureId: fee._id });

      setMessage("Fee structure assigned successfully.");

      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not assign fee");
    } finally {
      setAssigning(false);
    }
  }

  function dueOf(fee) {
    return Math.max(
      Number(fee.totalFee || 0) - Number(fee.paidAmount || 0),
      0
    );
  }

  function openPayment(fee) {
    setSelectedFee(fee);
    setPaymentAmount(String(dueOf(fee)));
    setMessage("");
    setError("");
  }

  async function makePayment(event) {
    event.preventDefault();

    if (!selectedFee) return;

    const amount = Number(paymentAmount);
    const due = dueOf(selectedFee);

    if (!amount || amount <= 0) {
      setError("Enter a valid payment amount.");
      return;
    }

    if (amount > due) {
      setError(`Maximum payable amount is ${money(due)}`);
      return;
    }

    try {
      setPaying(true);
      setError("");

      const response = await api.post("/fees/pay", {
        feeId: selectedFee._id,
        amount,
        paymentMethod: "Online"
      });

      setMessage(
        `Payment successful. Transaction ID: ${response.data.transactionId}`
      );

      setSelectedFee(null);
      setPaymentAmount("");

      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Payment failed");
    } finally {
      setPaying(false);
    }
  }

  /* ----- values for the active fee ----- */

  const total = activeFee ? Number(activeFee.totalFee || 0) : 0;
  const paid = activeFee ? Number(activeFee.paidAmount || 0) : 0;
  const due = Math.max(total - paid, 0);
  const percentage = total > 0 ? Math.min((paid / total) * 100, 100) : 0;

  const particulars = useMemo(() => {
    if (!activeFee) return [];

    const items = getParticulars(activeFee);

    return withStatus(
      items.length
        ? items
        : [{ name: "Total Fee", amount: total, status: "" }],
      paid
    );
  }, [activeFee, total, paid]);

  const payments = activeFee?.payments || [];

  return (
    <section className="sf-page">
      {/* ---------- Hero ---------- */}
      <header className="sf-hero">
        <img
          className="sf-hero-image"
          src={campusImage}
          alt=""
          aria-hidden="true"
        />
        <div className="sf-hero-overlay" />

        <div className="sf-hero-content">
          <div className="sf-hero-icon">
            <WalletCards size={44} strokeWidth={1.8} />
          </div>

          <div className="sf-hero-copy">
            <span className="sf-hero-kicker">Student Services</span>
            <h1>Fee Dashboard</h1>
            <p>
              Select your stream, branch and academic year to view your fees.
            </p>
          </div>
        </div>
      </header>

      {message && (
        <div className="sf-alert sf-alert-success" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="sf-alert sf-alert-error" role="alert">
          {error}
        </div>
      )}

      {/* ---------- Select fee structure ---------- */}
      <div className="sf-card">
        <div className="sf-card-head">
          <div className="sf-card-title">
            <span className="sf-title-tile">
              <Search size={24} strokeWidth={1.9} />
            </span>

            <div>
              <h2>Select Fee Structure</h2>
              <p>Choose the fee applicable to your academic program.</p>
            </div>
          </div>

          {matchingStructures.length > 0 && (
            <div className="sf-annual">
              <span>Annual Fee</span>
              <strong>{money(matchingStructures[0].annualFee)}</strong>
            </div>
          )}
        </div>

        <div className="sf-select-grid">
          <label className="sf-field">
            <span>Stream</span>
            <select
              className="sf-select"
              value={stream}
              onChange={event => {
                setStream(event.target.value);
                setBranch("");
                setAcademicYear("");
              }}
            >
              <option value="">Select Stream</option>
              {streams.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="sf-field">
            <span>Branch</span>
            <select
              className="sf-select"
              value={branch}
              disabled={!stream}
              onChange={event => {
                setBranch(event.target.value);
                setAcademicYear("");
              }}
            >
              <option value="">Select Branch</option>
              {branches.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="sf-field">
            <span>Academic Year</span>
            <select
              className="sf-select"
              value={academicYear}
              disabled={!branch}
              onChange={event => setAcademicYear(event.target.value)}
            >
              <option value="">Select Year</option>
              {years.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="sf-assign-btn"
            disabled={assigning || !matchingStructures.length}
            onClick={assignFee}
          >
            <Search size={19} />
            {assigning ? "Assigning..." : "Assign Fee"}
          </button>
        </div>
      </div>

      {/* ---------- My assigned fees ---------- */}
      <div className="sf-card">
        <div className="sf-card-head">
          <div className="sf-card-title">
            <span className="sf-title-tile">
              <FileText size={24} strokeWidth={1.9} />
            </span>

            <div>
              <h2>My Assigned Fees</h2>
              <p>Track your paid amount and remaining dues.</p>
            </div>
          </div>

          <div className="sf-head-right">
            {myFees.length > 1 && (
              <select
                className="sf-select sf-select-compact"
                value={activeFee?._id || ""}
                onChange={event => setActiveFeeId(event.target.value)}
                aria-label="Choose assigned fee"
              >
                {myFees.map(fee => (
                  <option key={fee._id} value={fee._id}>
                    {fee.stream} - {fee.branch} ({fee.academicYear})
                  </option>
                ))}
              </select>
            )}

            {activeFee &&
              (due === 0 ? (
                <span className="sf-status sf-status-paid">
                  <CheckCircle2 size={18} />
                  Fully Paid
                </span>
              ) : (
                <span className="sf-status sf-status-due">
                  <Clock3 size={18} />
                  Payment Due
                </span>
              ))}
          </div>
        </div>

        {loading ? (
          <div className="sf-empty">Loading fees...</div>
        ) : !activeFee ? (
          <div className="sf-empty">
            <WalletCards size={40} />
            <strong>No fee assigned</strong>
            <span>
              Select your stream, branch and academic year above.
            </span>
          </div>
        ) : (
          <>
            <p className="sf-fee-meta">
              {activeFee.stream}, {activeFee.branch}. Academic year{" "}
              {activeFee.academicYear}.
            </p>

            <div className="sf-money-grid">
              <div className="sf-money sf-money-blue">
                <span className="sf-money-icon">
                  <Wallet size={28} strokeWidth={1.9} />
                </span>
                <div>
                  <span>Total Fee</span>
                  <strong>{money(total)}</strong>
                </div>
              </div>

              <div className="sf-money sf-money-green">
                <span className="sf-money-icon">
                  <CreditCard size={28} strokeWidth={1.9} />
                </span>
                <div>
                  <span>Paid Amount</span>
                  <strong>{money(paid)}</strong>
                </div>
              </div>

              <div className="sf-money sf-money-red">
                <span className="sf-money-icon">
                  <Clock3 size={28} strokeWidth={1.9} />
                </span>
                <div>
                  <span>Remaining Due</span>
                  <strong>{money(due)}</strong>
                </div>
              </div>
            </div>

            <div className="sf-progress">
              <div className="sf-progress-top">
                <span>Payment Progress</span>
                <strong>{percentage.toFixed(0)}%</strong>
              </div>

              <div
                className="sf-progress-track"
                role="progressbar"
                aria-valuenow={Math.round(percentage)}
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  className="sf-progress-bar"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="sf-progress-bottom">
                <span>{money(paid)} paid</span>
                <span>{money(due)} remaining</span>
              </div>
            </div>

            <div className="sf-actions">
              {due > 0 ? (
                <button
                  type="button"
                  className="sf-pay-btn"
                  onClick={() => openPayment(activeFee)}
                >
                  <CreditCard size={19} />
                  Pay Fee
                </button>
              ) : (
                <div className="sf-no-due">
                  <CheckCircle2 size={19} />
                  No Remaining Due
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* ---------- Fee details + important information ---------- */}
      {activeFee && (
        <div className="sf-two-col">
          <div className="sf-card">
            <div className="sf-card-head">
              <div className="sf-card-title">
                <span className="sf-title-tile">
                  <IndianRupee size={24} strokeWidth={1.9} />
                </span>

                <div>
                  <h2>Fee Details</h2>
                  <p>Detailed breakdown of your fee structure.</p>
                </div>
              </div>
            </div>

            <div className="sf-table-wrap">
              <table className="sf-table">
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Particulars</th>
                    <th>Amount (₹)</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {particulars.map((item, index) => (
                    <tr key={`${item.name}-${index}`}>
                      <td>{index + 1}</td>
                      <td>{item.name}</td>
                      <td>{item.amount.toLocaleString("en-IN")}</td>
                      <td>
                        <span
                          className={`sf-badge sf-badge-${item.status.toLowerCase()}`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

                <tfoot>
                  <tr>
                    <td colSpan="2">Total</td>
                    <td colSpan="2">{total.toLocaleString("en-IN")}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="sf-card">
            <div className="sf-card-head">
              <div className="sf-card-title">
                <span className="sf-title-tile">
                  <Info size={24} strokeWidth={1.9} />
                </span>

                <div>
                  <h2>Important Information</h2>
                  <p>Please read the following details carefully.</p>
                </div>
              </div>
            </div>

            <ul className="sf-notes">
              {importantNotes.map(note => (
                <li key={note}>
                  <span className="sf-note-check">
                    <CheckCircle2 size={20} />
                  </span>
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ---------- Payment history ---------- */}
      {payments.length > 0 && (
        <div className="sf-card">
          <div className="sf-card-head">
            <div className="sf-card-title">
              <span className="sf-title-tile">
                <CreditCard size={24} strokeWidth={1.9} />
              </span>

              <div>
                <h2>Payment History</h2>
                <p>Payments recorded against this fee.</p>
              </div>
            </div>
          </div>

          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Amount (₹)</th>
                  <th>Transaction ID</th>
                </tr>
              </thead>

              <tbody>
                {payments.map(payment => (
                  <tr key={payment._id || payment.transactionId}>
                    <td>
                      {new Date(payment.paymentDate).toLocaleDateString("en-IN")}
                    </td>
                    <td>{payment.paymentMethod}</td>
                    <td>{Number(payment.amount).toLocaleString("en-IN")}</td>
                    <td className="sf-mono">{payment.transactionId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------- Payment modal ---------- */}
      {selectedFee && (
        <div
          className="sf-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={event => {
            if (event.target === event.currentTarget) {
              setSelectedFee(null);
            }
          }}
        >
          <div className="sf-modal">
            <div className="sf-modal-head">
              <div>
                <span>Fee Payment</span>
                <h3>
                  {selectedFee.stream} - {selectedFee.branch}
                </h3>
              </div>

              <button
                type="button"
                className="sf-modal-close"
                onClick={() => setSelectedFee(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="sf-modal-summary">
              <div>
                <span>Total Fee</span>
                <strong>{money(selectedFee.totalFee)}</strong>
              </div>

              <div>
                <span>Already Paid</span>
                <strong>{money(selectedFee.paidAmount)}</strong>
              </div>

              <div>
                <span>Remaining Due</span>
                <strong>{money(dueOf(selectedFee))}</strong>
              </div>
            </div>

            <form className="sf-modal-form" onSubmit={makePayment}>
              <label className="sf-field">
                <span>Payment Amount</span>

                <div className="sf-amount-input">
                  <IndianRupee size={18} />
                  <input
                    type="number"
                    min="1"
                    max={dueOf(selectedFee)}
                    value={paymentAmount}
                    onChange={event => setPaymentAmount(event.target.value)}
                    required
                  />
                </div>
              </label>

              <button
                type="submit"
                className="sf-pay-btn sf-pay-btn-wide"
                disabled={paying}
              >
                <CreditCard size={19} />
                {paying ? "Processing..." : "Confirm Payment"}
              </button>

              <p className="sf-modal-note">
                This version records the payment in the university system.
                Connect Razorpay or Stripe here for real online payment
                processing.
              </p>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}