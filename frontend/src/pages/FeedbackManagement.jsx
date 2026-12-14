import React, { useEffect, useState } from "react";
import {
  MessageSquare,
  RefreshCw,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Eye,
  X
} from "lucide-react";

import api from "../services/api";
import "./FeedbackManagement.css";

export default function FeedbackManagement() {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedFeedback, setSelectedFeedback] =
    useState(null);

  const [status, setStatus] =
    useState("Pending");

  const [adminReply, setAdminReply] =
    useState("");

  const [updating, setUpdating] =
    useState(false);

  useEffect(() => {
    loadFeedback();
  }, []);

  async function loadFeedback() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/feedback/all"
      );

      setFeedback(
        response.data?.feedback || []
      );

    } catch (err) {
      console.error(
        "Feedback management error:",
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

  function openFeedback(item) {
    setSelectedFeedback(item);
    setStatus(item.status || "Pending");
    setAdminReply(
      item.adminReply || ""
    );
  }

  function closeFeedback() {
    setSelectedFeedback(null);
    setAdminReply("");
    setStatus("Pending");
  }

  async function updateFeedback() {
    if (!selectedFeedback) return;

    try {
      setUpdating(true);

      await api.put(
        `/feedback/${selectedFeedback._id}/status`,
        {
          status,
          adminReply
        }
      );

      closeFeedback();
      await loadFeedback();

    } catch (err) {
      console.error(
        "Feedback update error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to update feedback"
      );

    } finally {
      setUpdating(false);
    }
  }

  function getStatusClass(status) {
    if (status === "Resolved") {
      return "management-status-resolved";
    }

    if (status === "Reviewed") {
      return "management-status-reviewed";
    }

    return "management-status-pending";
  }

  function getStatusIcon(status) {
    if (status === "Resolved") {
      return <CheckCircle2 size={15} />;
    }

    if (status === "Reviewed") {
      return <AlertCircle size={15} />;
    }

    return <Clock3 size={15} />;
  }

  return (
    <section className="feedback-management-page">

      {/* HEADER */}

      <div className="management-header">

        <div>
          <span className="management-kicker">
            STUDENT VOICE
          </span>

          <h2>Feedback Management</h2>

          <p>
            Review student feedback and respond
            without revealing student identity.
          </p>
        </div>

        <div className="management-header-icon">
          <MessageSquare size={30} />
        </div>

      </div>


      {/* ERROR */}

      {error && (
        <div className="management-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}


      {/* SUMMARY */}

      <div className="feedback-summary-grid">

        <div className="feedback-summary-card">
          <span>Total Feedback</span>
          <strong>
            {feedback.length}
          </strong>
        </div>

        <div className="feedback-summary-card pending">
          <span>Pending</span>
          <strong>
            {
              feedback.filter(
                item =>
                  item.status === "Pending"
              ).length
            }
          </strong>
        </div>

        <div className="feedback-summary-card reviewed">
          <span>Reviewed</span>
          <strong>
            {
              feedback.filter(
                item =>
                  item.status === "Reviewed"
              ).length
            }
          </strong>
        </div>

        <div className="feedback-summary-card resolved">
          <span>Resolved</span>
          <strong>
            {
              feedback.filter(
                item =>
                  item.status === "Resolved"
              ).length
            }
          </strong>
        </div>

      </div>


      {/* TABLE */}

      <div className="feedback-management-card">

        <div className="management-card-header">

          <div>
            <h3>Submitted Feedback</h3>

            <p>
              Student identity is hidden for
              anonymous review.
            </p>
          </div>

          <button
            type="button"
            onClick={loadFeedback}
            className="management-refresh-btn"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>


        {loading ? (

          <div className="management-loading">
            <RefreshCw
              size={25}
              className="feedback-spin"
            />
            Loading feedback...
          </div>

        ) : feedback.length === 0 ? (

          <div className="management-empty">
            <MessageSquare size={36} />

            <h4>
              No Feedback Available
            </h4>

            <p>
              Student feedback will appear here
              after submission.
            </p>
          </div>

        ) : (

          <div className="feedback-table-wrapper">

            <table className="feedback-table">

              <thead>
                <tr>
                  <th>Type</th>
                  <th>Regarding</th>
                  <th>Explanation</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {feedback.map(item => (

                  <tr key={item._id}>

                    <td>
                      <span className="management-type">
                        {item.type}
                      </span>
                    </td>

                    <td>
                      <span className="management-category">
                        {item.category}
                      </span>
                    </td>

                    <td>
                      <div className="management-reason">
                        {item.reason}
                      </div>
                    </td>

                    <td>
                      <span className="management-date">
                        {new Date(
                          item.createdAt
                        ).toLocaleDateString()}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`management-status ${getStatusClass(
                          item.status
                        )}`}
                      >
                        {getStatusIcon(item.status)}
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="feedback-view-btn"
                        onClick={() =>
                          openFeedback(item)
                        }
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* MODAL */}

      {selectedFeedback && (

        <div
          className="feedback-modal-overlay"
          onClick={closeFeedback}
        >

          <div
            className="feedback-modal"
            onClick={event =>
              event.stopPropagation()
            }
          >

            <div className="feedback-modal-header">

              <div>
                <h3>
                  Feedback Details
                </h3>

                <p>
                  Student identity is hidden.
                </p>
              </div>

              <button
                type="button"
                onClick={closeFeedback}
                className="feedback-modal-close"
              >
                <X size={20} />
              </button>

            </div>


            <div className="feedback-modal-tags">

              <span>
                {selectedFeedback.type}
              </span>

              <span>
                {selectedFeedback.category}
              </span>

            </div>


            <div className="feedback-detail-box">

              <label>
                Explanation
              </label>

              <p>
                {selectedFeedback.reason}
              </p>

            </div>


            <div className="feedback-field-management">

              <label>
                Status
              </label>

              <select
                value={status}
                onChange={event =>
                  setStatus(event.target.value)
                }
              >
                <option value="Pending">
                  Pending
                </option>

                <option value="Reviewed">
                  Reviewed
                </option>

                <option value="Resolved">
                  Resolved
                </option>
              </select>

            </div>


            <div className="feedback-field-management">

              <label>
                Response
              </label>

              <textarea
                value={adminReply}
                onChange={event =>
                  setAdminReply(
                    event.target.value
                  )
                }
                placeholder="Write a response to the student..."
                rows={5}
              />

            </div>


            <div className="feedback-modal-footer">

              <button
                type="button"
                onClick={closeFeedback}
                className="feedback-cancel-btn"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={updateFeedback}
                disabled={updating}
                className="feedback-save-btn"
              >
                {updating ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="feedback-spin"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    Save Response
                  </>
                )}
              </button>

            </div>

          </div>

        </div>

      )}

    </section>
  );
}