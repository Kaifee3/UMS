import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Plus,
  Trash2,
  WalletCards,
  IndianRupee,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  Search,
  CalendarDays,
  Pencil,
  Monitor,
  Settings2,
  Database,
  Eye,
  RotateCcw
} from "lucide-react";

import api from "../services/api";
import "./AdminFees.css";

const initialForm = {
  stream: "",
  branch: "",
  academicYear: "",
  annualFee: ""
};

export default function AdminFees() {
  const [form, setForm] = useState(initialForm);

  const [fees, setFees] = useState([]);
  const [studentFees, setStudentFees] = useState([]);

  const [loading, setLoading] = useState(false);
  const [studentFeesLoading, setStudentFeesLoading] =
    useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    await Promise.all([
      loadFees(),
      loadStudentFees()
    ]);
  }

  async function loadFees() {
    try {
      setLoading(true);

      const response = await api.get(
        "/fees/structures"
      );

      setFees(
        response.data?.fees || []
      );
    } catch (err) {
      console.error(
        "Fee structure loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load fee structures."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadStudentFees() {
    try {
      setStudentFeesLoading(true);

      const response = await api.get(
        "/fees/all"
      );

      setStudentFees(
        response.data?.fees || []
      );
    } catch (err) {
      console.error(
        "Student fee loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load student fee records."
      );
    } finally {
      setStudentFeesLoading(false);
    }
  }

  function updateField(field, value) {
    setForm(current => ({
      ...current,
      [field]: value
    }));

    setError("");
    setMessage("");
  }

  async function createFee(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (
      !form.stream.trim() ||
      !form.branch.trim() ||
      !form.academicYear.trim() ||
      !form.annualFee
    ) {
      setError(
        "Please fill all fee structure fields."
      );
      return;
    }

    try {
      setSaving(true);

      await api.post(
        "/fees/structures",
        {
          stream: form.stream.trim(),
          branch: form.branch.trim(),
          academicYear:
            form.academicYear.trim(),
          annualFee:
            Number(form.annualFee)
        }
      );

      setMessage(
        "Fee structure created successfully."
      );

      setForm({
        ...initialForm
      });

      await loadFees();
    } catch (err) {
      console.error(
        "Create fee error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Could not create fee structure."
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeFee(id) {
    const confirmed =
      window.confirm(
        "Disable this fee structure?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await api.delete(
        `/fees/structures/${id}`
      );

      setMessage(
        "Fee structure disabled successfully."
      );

      await loadFees();
    } catch (err) {
      console.error(
        "Delete fee error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Could not disable fee structure."
      );
    }
  }

  function resetForm() {
    setForm({
      ...initialForm
    });

    setError("");
    setMessage("");
  }

  function formatCurrency(value) {
    return `₹${Number(
      value || 0
    ).toLocaleString("en-IN")}`;
  }

  function getStatusClass(status) {
    const value =
      String(status || "Due")
        .toLowerCase();

    if (value === "paid") {
      return "paid";
    }

    if (
      value === "partial" ||
      value === "pending"
    ) {
      return "partial";
    }

    return "due";
  }

  function getStatusIcon(status) {
    const value =
      String(status || "Due")
        .toLowerCase();

    if (value === "paid") {
      return <CheckCircle size={14} />;
    }

    if (
      value === "partial" ||
      value === "pending"
    ) {
      return <Clock size={14} />;
    }

    return <AlertCircle size={14} />;
  }

  function getStudentInitials(name) {
    if (!name) {
      return "ST";
    }

    const words =
      String(name)
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    if (words.length === 1) {
      return words[0]
        .slice(0, 2)
        .toUpperCase();
    }

    return (
      words[0][0] +
      words[words.length - 1][0]
    ).toUpperCase();
  }

  function formatPaymentDate(value) {
    if (!value) {
      return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );
  }

  const filteredStudentFees =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      return studentFees.filter(
        student => {
          const searchableText = [
            student.studentName,
            student.email,
            student.rollNumber,
            student.course,
            student.stream,
            student.branch,
            student.academicYear
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          const matchesSearch =
            !query ||
            searchableText.includes(query);

          const currentStatus =
            String(
              student.status || "Due"
            ).toLowerCase();

          const matchesStatus =
            statusFilter === "All Status" ||
            currentStatus ===
              statusFilter.toLowerCase();

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      studentFees,
      search,
      statusFilter
    ]);

  const totalStudents =
    studentFees.length;

  const totalFee =
    studentFees.reduce(
      (sum, item) =>
        sum +
        Number(
          item.totalFee || 0
        ),
      0
    );

  const totalPaid =
    studentFees.reduce(
      (sum, item) =>
        sum +
        Number(
          item.paidAmount || 0
        ),
      0
    );

  const totalDue =
    studentFees.reduce(
      (sum, item) =>
        sum +
        Number(
          item.dueAmount || 0
        ),
      0
    );

  const paidStudents =
    studentFees.filter(
      item =>
        String(
          item.status || ""
        ).toLowerCase() === "paid"
    ).length;

  return (
    <section className="admin-fees-page">

      <div className="admin-fees-container">

        <div className="admin-fees-hero">

          <div className="fees-hero-content">

            <span className="fees-kicker">
              ADMINISTRATION
            </span>

            <h1>
              Fee Management
            </h1>

            <p>
              Manage fee structures and
              monitor student fee payments.
            </p>

          </div>

          <div className="fees-hero-art">

            <div className="hero-leaf hero-leaf-one" />
            <div className="hero-leaf hero-leaf-two" />

            <div className="hero-card-icon">
              <WalletCards size={30} />
            </div>

            <div className="hero-coins">
              <span>₹</span>
              <span>₹</span>
              <span>₹</span>
            </div>

            <div className="hero-document">
              <IndianRupee size={22} />
              <span />
              <span />
              <span />
            </div>

          </div>

        </div>

        {message && (
          <div className="fees-alert success">
            <CheckCircle size={17} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="fees-alert error">
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        <div className="admin-fees-grid">

          <div className="fee-form-card">

            <div className="fee-card-heading">

              <div className="fee-form-icon">
                <Plus size={22} />
              </div>

              <div>
                <h3>
                  Create Fee Structure
                </h3>

                <p>
                  Define the annual fee for
                  a stream and branch.
                </p>
              </div>

            </div>

            <form
              onSubmit={createFee}
              className="fee-form"
            >

              <label>
                <span>
                  Stream Name
                </span>

                <select
                  value={form.stream}
                  onChange={event =>
                    updateField(
                      "stream",
                      event.target.value
                    )
                  }
                  required
                >
                  <option value="">
                    Select Stream
                  </option>
                  <option value="B.Tech">
                    B.Tech
                  </option>
                  <option value="MCA">
                    MCA
                  </option>
                  <option value="MBA">
                    MBA
                  </option>
                  <option value="BBA">
                    BBA
                  </option>
                  <option value="BCA">
                    BCA
                  </option>
                </select>
              </label>

              <label>
                <span>
                  Branch Name
                </span>

                <select
                  value={form.branch}
                  onChange={event =>
                    updateField(
                      "branch",
                      event.target.value
                    )
                  }
                  required
                >
                  <option value="">
                    Select Branch
                  </option>
                  <option value="Computer Science Engineering">
                    Computer Science Engineering
                  </option>
                  <option value="Mechanical Engineering">
                    Mechanical Engineering
                  </option>
                  <option value="Computer Applications">
                    Computer Applications
                  </option>
                  <option value="Information Technology">
                    Information Technology
                  </option>
                  <option value="Electronics Engineering">
                    Electronics Engineering
                  </option>
                </select>
              </label>

              <label>
                <span>
                  Academic Year
                </span>

                <div className="fee-input-icon">

                  <CalendarDays size={17} />

                  <input
                    type="text"
                    required
                    placeholder="2026 - 2027"
                    value={
                      form.academicYear
                    }
                    onChange={event =>
                      updateField(
                        "academicYear",
                        event.target.value
                      )
                    }
                  />

                </div>
              </label>

              <label>
                <span>
                  Annual Fee (₹)
                </span>

                <div className="fee-input-icon">

                  <IndianRupee size={17} />

                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Enter annual fee"
                    value={
                      form.annualFee
                    }
                    onChange={event =>
                      updateField(
                        "annualFee",
                        event.target.value
                      )
                    }
                  />

                </div>
              </label>

              <div className="fee-form-actions">

                <button
                  type="submit"
                  className="fee-primary-btn"
                  disabled={saving}
                >
                  <Plus size={18} />

                  {saving
                    ? "Creating..."
                    : "Create Fee Structure"}
                </button>

                <button
                  type="button"
                  className="fee-reset-btn"
                  onClick={resetForm}
                >
                  <RotateCcw size={17} />
                  Reset
                </button>

              </div>

            </form>

          </div>

          <div className="fee-list-card">

            <div className="fee-list-heading">

              <div className="fee-list-title">

                <div className="fee-list-icon">
                  <Database size={21} />
                </div>

                <div>
                  <h3>
                    Fee Structures
                  </h3>

                  <p>
                    Active yearly fee plans
                  </p>
                </div>

              </div>

              <span className="fee-count">
                {fees.length} Total
              </span>

            </div>

            {loading ? (
              <div className="fee-empty">
                Loading fee structures...
              </div>
            ) : fees.length === 0 ? (
              <div className="fee-empty">
                No fee structures created yet.
              </div>
            ) : (
              <div className="fee-structure-list">

                {fees.map(fee => (

                  <div
                    className="fee-structure-item"
                    key={fee._id}
                  >

                    <div className="fee-structure-main">

                      <div className="fee-structure-icon">
                        {String(
                          fee.stream || ""
                        ).toLowerCase() ===
                        "mca" ? (
                          <Database size={20} />
                        ) : String(
                            fee.branch || ""
                          ).toLowerCase().includes(
                            "mechanical"
                          ) ? (
                          <Settings2 size={20} />
                        ) : (
                          <Monitor size={20} />
                        )}
                      </div>

                      <div className="fee-structure-info">

                        <strong>
                          {fee.stream}
                        </strong>

                        <span>
                          {fee.branch}
                        </span>

                        <small>
                          Academic Year:{" "}
                          {fee.academicYear}
                        </small>

                      </div>

                    </div>

                    <div className="fee-structure-price">

                      <strong>
                        {formatCurrency(
                          fee.annualFee
                        )}
                      </strong>

                      <span>
                        Per Year
                      </span>

                    </div>

                    <div className="fee-item-actions">

                      <button
                        type="button"
                        className="fee-edit-btn"
                        title="Edit fee structure"
                        onClick={() => {
                          setForm({
                            stream:
                              fee.stream || "",
                            branch:
                              fee.branch || "",
                            academicYear:
                              fee.academicYear ||
                              "",
                            annualFee:
                              fee.annualFee ||
                              ""
                          });

                          window.scrollTo({
                            top: 250,
                            behavior: "smooth"
                          });
                        }}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className="fee-delete-btn"
                        title="Disable fee structure"
                        onClick={() =>
                          removeFee(
                            fee._id
                          )
                        }
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </div>

                ))}

              </div>
            )}

          </div>

        </div>

        <div className="student-fee-section">

          <div className="student-fee-heading">

            <div className="student-fee-heading-left">

              <div className="student-fee-heading-icon">
                <WalletCards size={22} />
              </div>

              <div>

                <h3>
                  Student Fee Payments
                </h3>

                <p>
                  View and monitor student
                  fee payment records.
                </p>

              </div>

            </div>

            <div className="student-fee-tools">

              <div className="fee-search-box">

                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search by name, roll number or course..."
                  value={search}
                  onChange={event =>
                    setSearch(
                      event.target.value
                    )
                  }
                />

              </div>

              <select
                className="fee-status-filter"
                value={statusFilter}
                onChange={event =>
                  setStatusFilter(
                    event.target.value
                  )
                }
              >
                <option>
                  All Status
                </option>
                <option>
                  Paid
                </option>
                <option>
                  Partial
                </option>
                <option>
                  Due
                </option>
              </select>

              <button
                type="button"
                className="fee-calendar-btn"
                title="Payment date"
              >
                <CalendarDays size={18} />
              </button>

            </div>

          </div>

          <div className="fee-summary-grid">

            <div className="fee-summary-card">

              <div className="summary-icon">
                <Users size={20} />
              </div>

              <div>
                <span>
                  Students
                </span>

                <strong>
                  {totalStudents}
                </strong>
              </div>

            </div>

            <div className="fee-summary-card">

              <div className="summary-icon">
                <WalletCards size={20} />
              </div>

              <div>
                <span>
                  Total Fee
                </span>

                <strong>
                  {formatCurrency(
                    totalFee
                  )}
                </strong>
              </div>

            </div>

            <div className="fee-summary-card">

              <div className="summary-icon paid-summary">
                <CheckCircle size={20} />
              </div>

              <div>
                <span>
                  Total Paid
                </span>

                <strong>
                  {formatCurrency(
                    totalPaid
                  )}
                </strong>
              </div>

            </div>

            <div className="fee-summary-card">

              <div className="summary-icon due-summary">
                <AlertCircle size={20} />
              </div>

              <div>
                <span>
                  Total Due
                </span>

                <strong>
                  {formatCurrency(
                    totalDue
                  )}
                </strong>
              </div>

            </div>

          </div>

          <div className="student-fee-table-card">

            {studentFeesLoading ? (
              <div className="fee-empty large">
                Loading student payment records...
              </div>
            ) : filteredStudentFees.length === 0 ? (
              <div className="fee-empty large">
                <Users size={35} />

                <strong>
                  No student fee records found
                </strong>

                <span>
                  Payment records will appear
                  here after fees are assigned.
                </span>
              </div>
            ) : (
              <div className="student-fee-table-wrapper">

                <table className="student-fee-table">

                  <thead>

                    <tr>
                      <th>
                        #
                      </th>

                      <th>
                        STUDENT NAME
                      </th>

                      <th>
                        ROLL NUMBER
                      </th>

                      <th>
                        COURSE
                      </th>

                      <th>
                        ACADEMIC YEAR
                      </th>

                      <th>
                        AMOUNT (₹)
                      </th>

                      <th>
                        STATUS
                      </th>

                      <th>
                        PAYMENT DATE
                      </th>

                      <th>
                        ACTION
                      </th>
                    </tr>

                  </thead>

                  <tbody>

                    {filteredStudentFees.map(
                      (student, index) => (

                        <tr
                          key={
                            student._id ||
                            index
                          }
                        >

                          <td className="serial-cell">
                            {index + 1}
                          </td>

                          <td>

                            <div className="student-name-cell">

                              <div className="student-avatar">
                                {getStudentInitials(
                                  student.studentName
                                )}
                              </div>

                              <div>
                                <strong>
                                  {student.studentName ||
                                    "Unknown Student"}
                                </strong>

                                <span>
                                  {student.email ||
                                    "—"}
                                </span>
                              </div>

                            </div>

                          </td>

                          <td>
                            {student.rollNumber ||
                              "—"}
                          </td>

                          <td>

                            <div className="course-cell">

                              <strong>
                                {student.course ||
                                  student.stream ||
                                  "—"}
                              </strong>

                              {student.branch && (
                                <span>
                                  {student.branch}
                                </span>
                              )}

                            </div>

                          </td>

                          <td>
                            {student.academicYear ||
                              "—"}
                          </td>

                          <td>

                            <strong className="amount-cell">
                              {formatCurrency(
                                student.totalFee
                              )}
                            </strong>

                          </td>

                          <td>

                            <span
                              className={`fee-status ${getStatusClass(
                                student.status
                              )}`}
                            >
                              {getStatusIcon(
                                student.status
                              )}

                              {student.status ||
                                "Due"}
                            </span>

                          </td>

                          <td>
                            {formatPaymentDate(
                              student.paymentDate ||
                              student.paidAt
                            )}
                          </td>

                          <td>

                            <button
                              type="button"
                              className="payment-view-btn"
                              title="View payment"
                            >
                              <Eye size={17} />
                            </button>

                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>
            )}

          </div>

          {studentFees.length > 0 && (
            <div className="payment-footer">

              <span>
                Showing{" "}
                <strong>
                  {filteredStudentFees.length}
                </strong>{" "}
                of{" "}
                <strong>
                  {studentFees.length}
                </strong>{" "}
                student records
              </span>

              <span>
                Paid students:{" "}
                <strong>
                  {paidStudents}
                </strong>
              </span>

            </div>
          )}

        </div>

      </div>

    </section>
  );
}