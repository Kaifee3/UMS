import React, {
  useEffect,
  useState
} from "react";

import {
  CheckCircle,
  XCircle,
  Clock3,
  RefreshCw,
  WalletCards
} from "lucide-react";

import api from "../services/api";

import "./AdminReadmission.css";

export default function AdminReadmission() {
  const [requests, setRequests] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [processingId, setProcessingId] =
    useState(null);

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");

      const response =
        await api.get(
          "/readmission"
        );

      setRequests(
        response.data.requests || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load readmission requests."
      );
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(
    id,
    status
  ) {
    try {
      setProcessingId(id);
      setError("");
      setMessage("");

      const adminRemarks =
        window.prompt(
          `Enter remarks for ${status}:`,
          ""
        );

      if (adminRemarks === null) {
        setProcessingId(null);
        return;
      }

      await api.put(
        `/readmission/${id}/status`,
        {
          status,
          adminRemarks
        }
      );

      setMessage(
        `Readmission request ${status.toLowerCase()} successfully.`
      );

      await loadRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update request."
      );
    } finally {
      setProcessingId(null);
    }
  }

  function getFeeData(request) {
    const student =
      request.student || {};

    const fee =
      student.fee ||
      student.fees ||
      request.fee ||
      {};

    const total =
      Number(
        fee.totalAmount ??
          fee.totalFees ??
          fee.amount ??
          0
      );

    const paid =
      Number(
        fee.paidAmount ??
          fee.paidFees ??
          fee.paid ??
          0
      );

    const due =
      Math.max(
        total - paid,
        0
      );

    return {
      total,
      paid,
      due
    };
  }

  function formatMoney(value) {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
      }
    ).format(value || 0);
  }

  if (loading) {
    return (
      <section className="admin-readmission-page">
        <div className="admin-readmission-loading">
          Loading readmission requests...
        </div>
      </section>
    );
  }

  return (
    <section className="admin-readmission-page">

      <div className="admin-readmission-header">

        <div>
          <span>
            ADMINISTRATION
          </span>

          <h2>
            Readmission Management
          </h2>

          <p>
            Review student readmission
            applications and fee status.
          </p>
        </div>

        <button
          className="refresh-readmission-btn"
          onClick={loadRequests}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {message && (
        <div className="admin-readmission-alert success">
          {message}
        </div>
      )}

      {error && (
        <div className="admin-readmission-alert error">
          {error}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="admin-readmission-empty">
          <Clock3 size={42} />

          <h3>
            No readmission requests
          </h3>

          <p>
            Student applications will
            appear here.
          </p>
        </div>
      ) : (
        <div className="admin-readmission-list">

          {requests.map(request => {
            const student =
              request.student || {};

            const user =
              student.user || {};

            const fee =
              getFeeData(request);

            return (
              <div
                className="admin-readmission-card"
                key={request._id}
              >

                <div className="admin-readmission-top">

                  <div>
                    <h3>
                      {user.name ||
                        "Student"}
                    </h3>

                    <p>
                      {user.email ||
                        "No email"}
                    </p>
                  </div>

                  <div
                    className={`admin-request-status ${request.status.toLowerCase()}`}
                  >
                    {request.status ===
                    "Approved" ? (
                      <CheckCircle size={16} />
                    ) : request.status ===
                      "Rejected" ? (
                      <XCircle size={16} />
                    ) : (
                      <Clock3 size={16} />
                    )}

                    {request.status}
                  </div>

                </div>


                <div className="student-readmission-details">

                  <div>
                    <span>
                      Roll Number
                    </span>

                    <strong>
                      {student.rollNumber ||
                        "-"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Course
                    </span>

                    <strong>
                      {student.course ||
                        "-"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Academic Year
                    </span>

                    <strong>
                      {request.academicYear}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Semester
                    </span>

                    <strong>
                      {request.semester}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Reason
                    </span>

                    <strong>
                      {request.reason}
                    </strong>
                  </div>

                </div>


                {request.remarks && (
                  <div className="student-remarks">
                    <span>
                      Student Remarks
                    </span>

                    <p>
                      {request.remarks}
                    </p>
                  </div>
                )}


                <div className="admin-fee-summary">

                  <div className="fee-summary-title">
                    <WalletCards
                      size={19}
                    />

                    <strong>
                      Fee Payment Status
                    </strong>
                  </div>

                  <div className="fee-summary-grid">

                    <div>
                      <span>
                        Total Fees
                      </span>

                      <strong>
                        {formatMoney(
                          fee.total
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Paid
                      </span>

                      <strong className="paid-amount">
                        {formatMoney(
                          fee.paid
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Remaining Due
                      </span>

                      <strong className="due-amount">
                        {formatMoney(
                          fee.due
                        )}
                      </strong>
                    </div>

                  </div>

                </div>


                {request.adminRemarks && (
                  <div className="admin-existing-remarks">
                    <strong>
                      Admin Remarks
                    </strong>

                    <p>
                      {request.adminRemarks}
                    </p>
                  </div>
                )}


                {request.status ===
                  "Pending" && (
                  <div className="admin-readmission-actions">

                    <button
                      className="approve-btn"
                      disabled={
                        processingId ===
                        request._id
                      }
                      onClick={() =>
                        updateStatus(
                          request._id,
                          "Approved"
                        )
                      }
                    >
                      <CheckCircle
                        size={17}
                      />

                      {processingId ===
                      request._id
                        ? "Processing..."
                        : "Approve"}
                    </button>

                    <button
                      className="reject-btn"
                      disabled={
                        processingId ===
                        request._id
                      }
                      onClick={() =>
                        updateStatus(
                          request._id,
                          "Rejected"
                        )
                      }
                    >
                      <XCircle
                        size={17}
                      />

                      Reject
                    </button>

                  </div>
                )}

              </div>
            );
          })}

        </div>
      )}

    </section>
  );
}