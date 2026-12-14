import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Search,
  RefreshCw,
  IndianRupee,
  Users,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import api from "../services/api";

import "./FeeManagement.css";


export default function FeeManagement() {

  const [fees, setFees] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");


  async function loadFees() {
    try {
      setLoading(true);
      setError("");

      const response =
        await api.get("/fees/all");

      setFees(
        response.data?.fees || []
      );

    } catch (error) {
      console.error(
        "Load admin fees error:",
        error
      );

      setError(
        error.response?.data?.message ||
        "Failed to load student fee records."
      );

      setFees([]);

    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    loadFees();
  }, []);


  const filteredFees =
    useMemo(() => {

      const query =
        search
          .trim()
          .toLowerCase();

      if (!query) {
        return fees;
      }

      return fees.filter(
        fee => {

          const studentName =
            String(
              fee.studentName || ""
            ).toLowerCase();

          const email =
            String(
              fee.email || ""
            ).toLowerCase();

          const rollNumber =
            String(
              fee.rollNumber || ""
            ).toLowerCase();

          const course =
            String(
              fee.course || ""
            ).toLowerCase();

          return (
            studentName.includes(query) ||
            email.includes(query) ||
            rollNumber.includes(query) ||
            course.includes(query)
          );
        }
      );

    }, [fees, search]);


  const summary =
    useMemo(() => {

      return fees.reduce(
        (total, fee) => {

          total.totalFee +=
            Number(
              fee.totalFee || 0
            );

          total.paidAmount +=
            Number(
              fee.paidAmount || 0
            );

          total.dueAmount +=
            Number(
              fee.dueAmount || 0
            );

          return total;

        },
        {
          totalFee: 0,
          paidAmount: 0,
          dueAmount: 0
        }
      );

    }, [fees]);


  function formatMoney(
    amount
  ) {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
      }
    ).format(
      Number(amount || 0)
    );
  }


  function getStatusClass(
    status
  ) {

    if (
      status === "Paid"
    ) {
      return "paid";
    }

    if (
      status === "Partial"
    ) {
      return "partial";
    }

    return "due";
  }


  return (
    <section className="fee-page">

      <div className="fee-page-header">

        <div>

          <div className="fee-kicker">
            ADMINISTRATION
          </div>

          <h1>
            Fee Management
          </h1>

          <p>
            View student fee payments,
            paid amounts and remaining
            balances.
          </p>

        </div>


        <button
          type="button"
          className="fee-refresh-button"
          onClick={loadFees}
          disabled={loading}
        >
          <RefreshCw
            size={17}
          />

          {loading
            ? "Loading..."
            : "Refresh"}
        </button>

      </div>


      {error && (
        <div className="fee-error">
          {error}
        </div>
      )}


      <div className="fee-summary-grid">

        <div className="fee-summary-card">

          <div className="fee-summary-icon">
            <Users size={22} />
          </div>

          <div>

            <span>
              Students
            </span>

            <strong>
              {fees.length}
            </strong>

          </div>

        </div>


        <div className="fee-summary-card">

          <div className="fee-summary-icon">
            <IndianRupee size={22} />
          </div>

          <div>

            <span>
              Total Fees
            </span>

            <strong>
              {formatMoney(
                summary.totalFee
              )}
            </strong>

          </div>

        </div>


        <div className="fee-summary-card">

          <div className="fee-summary-icon">
            <CheckCircle size={22} />
          </div>

          <div>

            <span>
              Total Paid
            </span>

            <strong>
              {formatMoney(
                summary.paidAmount
              )}
            </strong>

          </div>

        </div>


        <div className="fee-summary-card">

          <div className="fee-summary-icon">
            <AlertCircle size={22} />
          </div>

          <div>

            <span>
              Total Due
            </span>

            <strong>
              {formatMoney(
                summary.dueAmount
              )}
            </strong>

          </div>

        </div>

      </div>


      <div className="fee-table-card">

        <div className="fee-table-header">

          <h2>
            Student Fee Records
          </h2>

          <div className="fee-search">

            <Search
              size={18}
            />

            <input
              type="text"
              placeholder="Search student, roll number..."
              value={search}
              onChange={event =>
                setSearch(
                  event.target.value
                )
              }
            />

          </div>

        </div>


        <div className="fee-table-wrapper">

          <table className="fee-table">

            <thead>

              <tr>

                <th>
                  Student
                </th>

                <th>
                  Roll Number
                </th>

                <th>
                  Course
                </th>

                <th>
                  Academic Year
                </th>

                <th>
                  Total Fee
                </th>

                <th>
                  Paid
                </th>

                <th>
                  Due
                </th>

                <th>
                  Status
                </th>

              </tr>

            </thead>


            <tbody>

              {loading ? (

                <tr>

                  <td
                    colSpan="8"
                    className="fee-empty"
                  >
                    Loading student fee records...
                  </td>

                </tr>

              ) : filteredFees.length === 0 ? (

                <tr>

                  <td
                    colSpan="8"
                    className="fee-empty"
                  >
                    No student fee records found.
                  </td>

                </tr>

              ) : (

                filteredFees.map(
                  fee => (

                    <tr
                      key={
                        fee._id
                      }
                    >

                      <td>

                        <div className="fee-student">

                          <div className="fee-avatar">

                            {(
                              fee.studentName ||
                              "ST"
                            )
                              .substring(
                                0,
                                2
                              )
                              .toUpperCase()}

                          </div>

                          <div>

                            <strong>
                              {
                                fee.studentName ||
                                "Unknown Student"
                              }
                            </strong>

                            <small>
                              {
                                fee.email ||
                                "No email"
                              }
                            </small>

                          </div>

                        </div>

                      </td>


                      <td>
                        {
                          fee.rollNumber ||
                          "—"
                        }
                      </td>


                      <td>
                        {
                          fee.course ||
                          "—"
                        }
                      </td>


                      <td>
                        {
                          fee.academicYear ||
                          "—"
                        }
                      </td>


                      <td className="fee-total">
                        {formatMoney(
                          fee.totalFee
                        )}
                      </td>


                      <td className="fee-paid">
                        {formatMoney(
                          fee.paidAmount
                        )}
                      </td>


                      <td className="fee-due">
                        {formatMoney(
                          fee.dueAmount
                        )}
                      </td>


                      <td>

                        <span
                          className={
                            `fee-status ${getStatusClass(
                              fee.status
                            )}`
                          }
                        >
                          {
                            fee.status
                          }
                        </span>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </div>

    </section>
  );
}