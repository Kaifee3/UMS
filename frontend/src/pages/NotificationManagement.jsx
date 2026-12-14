import React, {
  useEffect,
  useState
} from "react";

import {
  Bell,
  Send,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

import api from "../services/api";

import "./NotificationManagement.css";


const CATEGORIES = [
  "Exam",
  "Result",
  "Exam Schedule",
  "Academic",
  "Fees",
  "Action",
  "Terminated",
  "Class Cancellation",
  "Class Adjustment",
  "Holiday"
];


export default function NotificationManagement() {

  const [form, setForm] = useState({
    title: "",
    message: "",
    category: ""
  });

  const [
    notifications,
    setNotifications
  ] = useState([]);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    submitting,
    setSubmitting
  ] = useState(false);

  const [
    error,
    setError
  ] = useState("");

  const [
    success,
    setSuccess
  ] = useState("");


  useEffect(() => {
    loadNotifications();
  }, []);


  async function loadNotifications() {

    try {

      setLoading(true);

      const response =
        await api.get(
          "/notifications/all"
        );

      setNotifications(
        response.data?.notifications ||
        []
      );

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to load notifications"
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

    setForm(prev => ({
      ...prev,
      [name]: value
    }));

  }


  async function handleSubmit(event) {

    event.preventDefault();

    setError("");
    setSuccess("");


    if (
      !form.title.trim() ||
      !form.message.trim() ||
      !form.category
    ) {

      setError(
        "Please fill all notification fields."
      );

      return;
    }


    try {

      setSubmitting(true);

      await api.post(
        "/notifications",
        {
          title: form.title.trim(),
          message: form.message.trim(),
          category: form.category
        }
      );


      setSuccess(
        "Notification sent successfully."
      );


      setForm({
        title: "",
        message: "",
        category: ""
      });


      await loadNotifications();

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Failed to create notification"
      );

    } finally {

      setSubmitting(false);

    }
  }


  async function deleteNotification(
    id
  ) {

    const confirmed =
      window.confirm(
        "Are you sure you want to delete this notification?"
      );

    if (!confirmed) {
      return;
    }


    try {

      await api.delete(
        `/notifications/${id}`
      );

      await loadNotifications();

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Failed to delete notification"
      );

    }
  }


  return (

    <section className="notification-management-page">

      <div className="notification-management-header">

        <div>

          <span>
            UNIVERSITY COMMUNICATION
          </span>

          <h2>
            Notification Management
          </h2>

          <p>
            Create announcements for students.
          </p>

        </div>

        <div className="notification-management-icon">
          <Bell size={30} />
        </div>

      </div>


      {error && (

        <div className="notification-management-error">

          <AlertCircle size={18} />

          {error}

        </div>

      )}


      {success && (

        <div className="notification-management-success">

          <CheckCircle2 size={18} />

          {success}

        </div>

      )}


      {/* =================================================
          CREATE
      ================================================= */}

      <div className="notification-create-card">

        <div className="notification-create-heading">

          <Bell size={21} />

          <div>

            <h3>
              Create Announcement
            </h3>

            <p>
              This announcement will be visible
              to students.
            </p>

          </div>

        </div>


        <form
          onSubmit={handleSubmit}
        >

          <div className="notification-management-grid">

            <div className="notification-management-field">

              <label>
                Notification Category
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >

                <option value="">
                  Select category
                </option>

                {CATEGORIES.map(
                  category => (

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


            <div className="notification-management-field">

              <label>
                Notification Title
              </label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter notification title"
                maxLength={200}
              />

            </div>

          </div>


          <div className="notification-management-field">

            <label>
              Notification Message
            </label>

            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Write the announcement for students..."
              rows={6}
              maxLength={3000}
            />

          </div>


          <div className="notification-management-submit">

            <button
              type="submit"
              disabled={submitting}
            >

              {submitting ? (
                <>
                  <RefreshCw
                    size={16}
                    className="notification-spin"
                  />

                  Sending...
                </>
              ) : (
                <>
                  <Send size={16} />

                  Send Announcement
                </>
              )}

            </button>

          </div>

        </form>

      </div>


      {/* =================================================
          EXISTING
      ================================================= */}

      <div className="notification-management-list">

        <div className="notification-management-list-header">

          <div>

            <h3>
              Existing Announcements
            </h3>

            <p>
              Manage announcements already sent.
            </p>

          </div>

          <button
            type="button"
            onClick={loadNotifications}
          >
            <RefreshCw size={15} />
            Refresh
          </button>

        </div>


        {loading ? (

          <div className="notification-management-loading">

            <RefreshCw
              size={24}
              className="notification-spin"
            />

            Loading...

          </div>

        ) : notifications.length === 0 ? (

          <div className="notification-management-empty">

            <Bell size={32} />

            <h4>
              No Announcements
            </h4>

            <p>
              Create your first announcement above.
            </p>

          </div>

        ) : (

          <div className="notification-management-items">

            {notifications.map(
              notification => (

                <div
                  className="notification-management-item"
                  key={notification._id}
                >

                  <div>

                    <span className="management-category">
                      {notification.category}
                    </span>

                    <h4>
                      {notification.title}
                    </h4>

                    <p>
                      {notification.message}
                    </p>

                    <small>
                      {new Date(
                        notification.createdAt
                      ).toLocaleString("en-IN")}
                    </small>

                  </div>


                  <button
                    type="button"
                    className="notification-delete-btn"
                    onClick={() =>
                      deleteNotification(
                        notification._id
                      )
                    }
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>

                </div>

              )
            )}

          </div>

        )}

      </div>

    </section>
  );
}