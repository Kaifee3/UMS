import React, { useEffect, useState } from "react";

import {
  RotateCcw,
  Send,
  Clock3,
  CheckCircle2,
  XCircle,
  CalendarDays,
  GraduationCap,
  FileText,
  MessageSquare,
  Settings,
  UsersRound,
  Info,
  ClipboardCheck
} from "lucide-react";

import api from "../services/api";

import campusImage from "../public/Indira University Campus Entrance.png";

import "./Readmission.css";

const initialForm = {
  academicYear: "",
  semester: "",
  reason: "",
  remarks: ""
};

const reasons = [
  "Academic Break",
  "Medical Leave",
  "Financial Reasons",
  "Personal Reasons",
  "Family Reasons",
  "Other"
];

const semesters = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8"
];

export default function Readmission() {
  const [form, setForm] = useState(initialForm);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/readmission/me");

      setRequests(response.data.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load readmission requests"
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  }

  async function submitRequest(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (
      !form.academicYear ||
      !form.semester ||
      !form.reason
    ) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post(
        "/readmission",
        form
      );

      setMessage(
        response.data.message ||
          "Readmission request submitted successfully."
      );

      setForm(initialForm);

      await loadRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit readmission request"
      );
    } finally {
      setSubmitting(false);
    }
  }

  function getStatusIcon(status) {
    if (status === "Approved") {
      return <CheckCircle2 size={18} />;
    }

    if (status === "Rejected") {
      return <XCircle size={18} />;
    }

    return <Clock3 size={18} />;
  }

  return (
    <section className="readmission-page">

      <header className="readmission-hero">

        <img
          className="readmission-hero-image"
          src={campusImage}
          alt=""
          aria-hidden="true"
        />

        <div className="readmission-hero-overlay" />

        <div className="readmission-hero-content">

          <div className="readmission-hero-icon">
            <ClipboardCheck
              size={46}
              strokeWidth={1.8}
            />
          </div>

          <div className="readmission-hero-copy">

            <span className="readmission-hero-kicker">
              STUDENT SERVICES
            </span>

            <h1>
              Readmission
            </h1>

            <p>
              Submit and track your readmission request.
            </p>

          </div>

        </div>

      </header>

      {message && (
        <div className="readmission-alert success">
          <CheckCircle2 size={19} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="readmission-alert error">
          <XCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      <div className="readmission-main-grid">

        <div className="readmission-form-card">

          <div className="readmission-card-heading">

            <div className="readmission-heading-icon">
              <RotateCcw size={27} />
            </div>

            <div>
              <h2>
                Apply for Readmission
              </h2>

              <p>
                Enter your academic details and submit your request.
              </p>
            </div>

          </div>

          <form
            className="readmission-form"
            onSubmit={submitRequest}
          >

            <div className="form-row">

              <div className="field-icon">
                <CalendarDays size={25} />
              </div>

              <div className="field-content">

                <label htmlFor="academicYear">
                  Academic Year
                </label>

                <select
                  id="academicYear"
                  value={form.academicYear}
                  onChange={(event) =>
                    updateField(
                      "academicYear",
                      event.target.value
                    )
                  }
                  required
                >
                  <option value="">
                    Select Academic Year
                  </option>

                  <option value="2025-26">
                    2025-26
                  </option>

                  <option value="2026-27">
                    2026-27
                  </option>

                  <option value="2027-28">
                    2027-28
                  </option>

                  <option value="2028-29">
                    2028-29
                  </option>
                </select>

              </div>

            </div>

            <div className="form-row">

              <div className="field-icon">
                <GraduationCap size={25} />
              </div>

              <div className="field-content">

                <label htmlFor="semester">
                  Semester
                </label>

                <select
                  id="semester"
                  value={form.semester}
                  onChange={(event) =>
                    updateField(
                      "semester",
                      event.target.value
                    )
                  }
                  required
                >
                  <option value="">
                    Select Semester
                  </option>

                  {semesters.map((semester) => (
                    <option
                      key={semester}
                      value={semester}
                    >
                      Semester {semester}
                    </option>
                  ))}
                </select>

              </div>

            </div>

            <div className="form-row">

              <div className="field-icon">
                <FileText size={25} />
              </div>

              <div className="field-content">

                <label htmlFor="reason">
                  Reason for Readmission
                </label>

                <select
                  id="reason"
                  value={form.reason}
                  onChange={(event) =>
                    updateField(
                      "reason",
                      event.target.value
                    )
                  }
                  required
                >
                  <option value="">
                    Select Reason
                  </option>

                  {reasons.map((reason) => (
                    <option
                      key={reason}
                      value={reason}
                    >
                      {reason}
                    </option>
                  ))}
                </select>

              </div>

            </div>

            <div className="form-row textarea-row">

              <div className="field-icon">
                <MessageSquare size={25} />
              </div>

              <div className="field-content">

                <label htmlFor="remarks">
                  Additional Remarks
                </label>

                <textarea
                  id="remarks"
                  rows="4"
                  maxLength={500}
                  placeholder="Explain your reason for readmission..."
                  value={form.remarks}
                  onChange={(event) =>
                    updateField(
                      "remarks",
                      event.target.value
                    )
                  }
                />

                <div className="character-count">
                  {form.remarks.length}/500
                </div>

              </div>

            </div>

            <button
              type="submit"
              className="submit-readmission-btn"
              disabled={submitting}
            >

              <Send size={21} />

              <span>
                {submitting
                  ? "Submitting..."
                  : "Submit Readmission Request"}
              </span>

            </button>

          </form>

        </div>

        <div className="readmission-right-column">

          <div className="readmission-info-card">

            <div className="info-card-title">

              <div className="small-title-icon">
                <Settings size={25} />
              </div>

              <div>
                <h2>
                  Readmission Process
                </h2>

                <p>
                  Follow these steps to complete your readmission.
                </p>
              </div>

            </div>

            <div className="readmission-steps">

              <div className="readmission-step active">

                <div className="step-number blue">
                  1
                </div>

                <div className="step-icon blue-icon">
                  <FileText size={24} />
                </div>

                <div className="step-content">

                  <strong>
                    Submit Request
                  </strong>

                  <p>
                    Complete the readmission form with your academic
                    details and submit it.
                  </p>

                </div>

              </div>

              <div className="readmission-step">

                <div className="step-number green">
                  2
                </div>

                <div className="step-icon green-icon">
                  <UsersRound size={24} />
                </div>

                <div className="step-content">

                  <strong>
                    University Review
                  </strong>

                  <p>
                    Your request will be reviewed by the administration.
                  </p>

                </div>

              </div>

              <div className="readmission-step">

                <div className="step-number orange">
                  3
                </div>

                <div className="step-icon orange-icon">
                  <CheckCircle2 size={24} />
                </div>

                <div className="step-content">

                  <strong>
                    Decision
                  </strong>

                  <p>
                    You will be notified about the approval or rejection
                    of your request.
                  </p>

                </div>

              </div>

            </div>

          </div>

          <div className="important-info-card">

            <div className="important-heading">

              <div className="important-icon">
                <Info size={25} />
              </div>

              <h2>
                Important Information
              </h2>

            </div>

            <div className="important-list">

              <div className="important-item">
                <CheckCircle2 size={18} />
                <span>
                  Submit your readmission request before the deadline.
                </span>
              </div>

              <div className="important-item">
                <CheckCircle2 size={18} />
                <span>
                  Ensure all academic details are correct.
                </span>
              </div>

              <div className="important-item">
                <CheckCircle2 size={18} />
                <span>
                  Attach any required documents if applicable.
                </span>
              </div>

              <div className="important-item">
                <CheckCircle2 size={18} />
                <span>
                  You will be notified via email and dashboard
                  about the decision.
                </span>
              </div>

              <div className="important-item">
                <CheckCircle2 size={18} />
                <span>
                  For any queries, contact the admission office.
                </span>
              </div>

            </div>

          </div>

        </div>

      </div>

      <div className="readmission-history">

        <div className="history-heading">

          <div>
            <h2>
              My Readmission Requests
            </h2>

            <p>
              Track your previous applications and their status.
            </p>
          </div>

          <button
            type="button"
            className="refresh-history-btn"
            onClick={loadRequests}
            disabled={loading}
          >
            <RotateCcw size={18} />
            Refresh
          </button>

        </div>

        {loading ? (

          <div className="readmission-empty">

            <div className="loading-spinner" />

            <p>
              Loading requests...
            </p>

          </div>

        ) : requests.length === 0 ? (

          <div className="readmission-empty">

            <div className="empty-icon">
              <RotateCcw size={36} />
            </div>

            <h3>
              No requests yet
            </h3>

            <p>
              Your submitted readmission requests will appear here.
            </p>

          </div>

        ) : (

          <div className="readmission-list">

            {requests.map((request) => (

              <div
                className="readmission-request"
                key={request._id}
              >

                <div className="request-main">

                  <div className="request-top">

                    <span className="request-year">
                      {request.academicYear}
                    </span>

                    <span
                      className={`readmission-status ${String(
                        request.status || "Pending"
                      ).toLowerCase()}`}
                    >
                      {getStatusIcon(request.status)}
                      {request.status}
                    </span>

                  </div>

                  <h3>
                    Semester {request.semester}
                  </h3>

                  <p>
                    <strong>Reason:</strong>{" "}
                    {request.reason}
                  </p>

                  {request.remarks && (
                    <p>
                      <strong>Remarks:</strong>{" "}
                      {request.remarks}
                    </p>
                  )}

                  <small>
                    Submitted:{" "}
                    {new Date(
                      request.createdAt
                    ).toLocaleDateString("en-IN")}
                  </small>

                  {request.adminRemarks && (
                    <div className="admin-remarks">

                      <strong>
                        University Remarks
                      </strong>

                      <p>
                        {request.adminRemarks}
                      </p>

                    </div>
                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </section>
  );
}