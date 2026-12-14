import React, { useEffect, useState } from "react";

import {
  MessageSquare,
  Send,
  RefreshCw,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Settings,
  GraduationCap,
  UsersRound,
  Lightbulb,
  Star,
  ClipboardList
} from "lucide-react";

import api from "../services/api";

import campusImage from "../public/Indira University Campus Entrance.png";

import "./StudentFeedback.css";

const TYPES = [
  "Enquiry",
  "Suggestion",
  "Complaint"
];

const CATEGORIES = [
  "Teacher",
  "Management",
  "University",
  "Academic",
  "Classroom"
];

export default function StudentFeedback() {
  const [form, setForm] = useState({
    type: "",
    category: "",
    reason: ""
  });

  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadFeedback();
  }, []);

  async function loadFeedback() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/feedback/my");

      setFeedback(
        response.data?.feedback || []
      );
    } catch (err) {
      console.error(
        "Feedback loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load feedback"
      );
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    const {
      name,
      value
    } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.type ||
      !form.category ||
      !form.reason.trim()
    ) {
      setError(
        "Please fill all feedback fields."
      );
      return;
    }

    try {
      setSubmitting(true);

      await api.post(
        "/feedback",
        {
          type: form.type,
          category: form.category,
          reason: form.reason.trim()
        }
      );

      setSuccess(
        "Your feedback has been submitted successfully."
      );

      setForm({
        type: "",
        category: "",
        reason: ""
      });

      await loadFeedback();
    } catch (err) {
      console.error(
        "Feedback submit error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to submit feedback"
      );
    } finally {
      setSubmitting(false);
    }
  }

  function getStatusClass(status) {
    if (status === "Resolved") {
      return "status-resolved";
    }

    if (status === "Reviewed") {
      return "status-reviewed";
    }

    return "status-pending";
  }

  function getStatusIcon(status) {
    if (status === "Resolved") {
      return <CheckCircle2 size={16} />;
    }

    if (status === "Reviewed") {
      return <AlertCircle size={16} />;
    }

    return <Clock3 size={16} />;
  }

  return (
    <section className="student-feedback-page">

      <header className="feedback-hero">

        <img
          className="feedback-hero-image"
          src={campusImage}
          alt=""
          aria-hidden="true"
        />

        <div className="feedback-hero-overlay" />

        <div className="feedback-hero-content">

          <div className="feedback-hero-icon">
            <MessageSquare size={43} />
          </div>

          <div className="feedback-hero-copy">

            <span className="feedback-kicker">
              STUDENT VOICE
            </span>

            <h1>
              Faculty Feedback
            </h1>

            <p>
              Share your enquiry, suggestion or complaint
              with the university.
            </p>

          </div>

        </div>

      </header>

      {error && (
        <div className="feedback-alert feedback-error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="feedback-alert feedback-success">
          <CheckCircle2 size={19} />
          <span>{success}</span>
        </div>
      )}

      <div className="feedback-main-grid">

        <div className="feedback-form-card">

          <div className="feedback-card-heading">

            <div className="feedback-heading-icon">
              <MessageSquare size={25} />
            </div>

            <div>
              <h2>
                Submit Your Feedback
              </h2>

              <p>
                Your feedback helps us improve the
                student experience.
              </p>
            </div>

          </div>

          <form
            onSubmit={handleSubmit}
            className="feedback-form"
          >

            <div className="feedback-form-grid">

              <div className="feedback-field">

                <div className="feedback-field-icon">
                  <Settings size={22} />
                </div>

                <div className="feedback-field-content">

                  <label htmlFor="type">
                    Type of Enquiry
                    <span>*</span>
                  </label>

                  <select
                    id="type"
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                  >
                    <option value="">
                      Select feedback type
                    </option>

                    {TYPES.map((type) => (
                      <option
                        key={type}
                        value={type}
                      >
                        {type}
                      </option>
                    ))}
                  </select>

                </div>

              </div>

              <div className="feedback-field">

                <div className="feedback-field-icon">
                  <Settings size={22} />
                </div>

                <div className="feedback-field-content">

                  <label htmlFor="category">
                    Regarding
                    <span>*</span>
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option value="">
                      Select category
                    </option>

                    {CATEGORIES.map(
                      (category) => (
                        <option
                          key={category}
                          value={category}
                        >
                          {category}
                        </option>
                      )
                    )}
                  </select>

                </div>

              </div>

            </div>

            <div className="feedback-field feedback-reason-field">

              <div className="feedback-field-icon">
                <ClipboardList size={22} />
              </div>

              <div className="feedback-field-content">

                <label htmlFor="reason">
                  Explain Your Reason
                  <span>*</span>
                </label>

                <textarea
                  id="reason"
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Please explain your enquiry, suggestion or complaint in detail..."
                  rows={6}
                  maxLength={2000}
                />

                <div className="feedback-character-count">
                  {form.reason.length}/2000
                </div>

              </div>

            </div>

            <div className="feedback-form-footer">

              <div className="feedback-note">

                <div className="feedback-note-icon">
                  <AlertCircle size={18} />
                </div>

                <p>
                  Please provide clear and respectful
                  information so the concerned department
                  can understand your feedback.
                </p>

              </div>

              <button
                type="submit"
                disabled={submitting}
                className="feedback-submit-btn"
              >

                {submitting ? (
                  <>
                    <RefreshCw
                      size={18}
                      className="feedback-spin"
                    />

                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={18} />

                    Submit Feedback
                  </>
                )}

              </button>

            </div>

          </form>

        </div>

        <aside className="feedback-side-column">

          <div className="feedback-info-card">

            <div className="feedback-info-heading">

              <div className="feedback-info-icon">
                <Settings size={24} />
              </div>

              <div>
                <h2>
                  Why Your Feedback Matters?
                </h2>

                <p>
                  Your valuable feedback helps us:
                </p>
              </div>

            </div>

            <div className="feedback-benefits">

              <div className="feedback-benefit">

                <div className="benefit-icon blue">
                  <GraduationCap size={22} />
                </div>

                <span>
                  Improve teaching and learning
                  experience
                </span>

              </div>

              <div className="feedback-benefit">

                <div className="benefit-icon green">
                  <UsersRound size={22} />
                </div>

                <span>
                  Address academic and administrative
                  concerns
                </span>

              </div>

              <div className="feedback-benefit">

                <div className="benefit-icon yellow">
                  <Lightbulb size={22} />
                </div>

                <span>
                  Implement suggestions for a better
                  campus
                </span>

              </div>

              <div className="feedback-benefit">

                <div className="benefit-icon purple">
                  <Star size={22} />
                </div>

                <span>
                  Build a more student-friendly
                  environment
                </span>

              </div>

            </div>

          </div>

          <div className="feedback-info-card guidelines-card">

            <div className="feedback-info-heading">

              <div className="feedback-info-icon">
                <ClipboardList size={24} />
              </div>

              <div>
                <h2>
                  Important Guidelines
                </h2>

                <p>
                  Please keep the following in mind:
                </p>
              </div>

            </div>

            <div className="guideline-list">

              <div className="guideline-item">
                <CheckCircle2 size={18} />

                <span>
                  Be clear and specific in your
                  feedback.
                </span>
              </div>

              <div className="guideline-item">
                <CheckCircle2 size={18} />

                <span>
                  Use respectful and professional
                  language.
                </span>
              </div>

              <div className="guideline-item">
                <CheckCircle2 size={18} />

                <span>
                  Provide relevant details
                  (subject, faculty, date, etc.).
                </span>
              </div>

              <div className="guideline-item">
                <CheckCircle2 size={18} />

                <span>
                  Avoid abusive or inappropriate
                  content.
                </span>
              </div>

              <div className="guideline-item">
                <CheckCircle2 size={18} />

                <span>
                  Your feedback will be reviewed by
                  the concerned department.
                </span>
              </div>

            </div>

          </div>

        </aside>

      </div>

      <div className="my-feedback-section">

        <div className="my-feedback-heading">

          <div>
            <span className="feedback-history-kicker">
              FEEDBACK HISTORY
            </span>

            <h2>
              My Submitted Feedback
            </h2>
          </div>

          <button
            type="button"
            onClick={loadFeedback}
            className="feedback-refresh-btn"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

        {loading ? (

          <div className="feedback-loading">

            <RefreshCw
              size={24}
              className="feedback-spin"
            />

            <span>
              Loading your feedback...
            </span>

          </div>

        ) : feedback.length === 0 ? (

          <div className="feedback-empty">

            <MessageSquare size={34} />

            <h3>
              No Feedback Submitted
            </h3>

            <p>
              Your submitted feedback will appear
              here.
            </p>

          </div>

        ) : (

          <div className="feedback-history-list">

            {feedback.map((item) => (

              <div
                className="feedback-history-card"
                key={item._id}
              >

                <div className="feedback-history-top">

                  <div className="feedback-tags">

                    <span className="feedback-type-tag">
                      {item.type}
                    </span>

                    <span className="feedback-category-tag">
                      {item.category}
                    </span>

                  </div>

                  <span
                    className={`feedback-status ${getStatusClass(
                      item.status
                    )}`}
                  >
                    {getStatusIcon(item.status)}
                    {item.status}
                  </span>

                </div>

                <p className="feedback-history-reason">
                  {item.reason}
                </p>

                {item.adminReply && (
                  <div className="feedback-reply">

                    <strong>
                      Response
                    </strong>

                    <p>
                      {item.adminReply}
                    </p>

                  </div>
                )}

                <small>
                  Submitted on{" "}
                  {new Date(
                    item.createdAt
                  ).toLocaleString()}
                </small>

              </div>

            ))}

          </div>

        )}

      </div>

    </section>
  );
}