import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Bell,
  RefreshCw,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  FileText,
  CalendarCheck,
  BookOpen,
  CreditCard,
  Settings,
  Ban,
  CalendarX2,
  ArrowRightLeft,
  Search,
  SlidersHorizontal,
  Info,
  Building2,
  Clock3
} from "lucide-react";

import api from "../services/api";

import campusImage from "../public/Indira University Campus Entrance.png";

import "./Notifications.css";

const CATEGORY_LIST = [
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

const CATEGORY_ICONS = {
  Exam: GraduationCap,
  Result: FileText,
  "Exam Schedule": CalendarCheck,
  Academic: BookOpen,
  Fees: CreditCard,
  Action: Settings,
  Terminated: Ban,
  "Class Cancellation": CalendarX2,
  "Class Adjustment": ArrowRightLeft,
  Holiday: CalendarDays
};

const CATEGORY_COLORS = {
  Exam: "blue",
  Result: "green",
  "Exam Schedule": "orange",
  Academic: "purple",
  Fees: "cyan",
  Action: "red",
  Terminated: "pink",
  "Class Cancellation": "indigo",
  "Class Adjustment": "teal",
  Holiday: "yellow"
};

function getCategoryClass(category) {
  return CATEGORY_COLORS[category] || "blue";
}

function getCategoryIcon(category) {
  return CATEGORY_ICONS[category] || Bell;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications/my");

      setNotifications(
        response.data?.notifications || []
      );
    } catch (err) {
      console.error(
        "Notification loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load notifications"
      );
    } finally {
      setLoading(false);
    }
  }

  function getCategoryCount(category) {
    return notifications.filter(
      (notification) =>
        notification.category === category
    ).length;
  }

  const filteredNotifications = useMemo(() => {
    let result =
      selectedCategory === "All"
        ? notifications
        : notifications.filter(
            (notification) =>
              notification.category ===
              selectedCategory
          );

    if (searchText.trim()) {
      const search = searchText
        .trim()
        .toLowerCase();

      result = result.filter(
        (notification) =>
          String(notification.title || "")
            .toLowerCase()
            .includes(search) ||
          String(notification.message || "")
            .toLowerCase()
            .includes(search) ||
          String(notification.category || "")
            .toLowerCase()
            .includes(search)
      );
    }

    return result;
  }, [
    notifications,
    selectedCategory,
    searchText
  ]);

  const categorySummary = useMemo(() => {
    return CATEGORY_LIST.map((category) => ({
      category,
      count: getCategoryCount(category)
    }));
  }, [notifications]);

  function formatDate(value) {
    if (!value) {
      return "--";
    }

    return new Date(value).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );
  }

  function formatTime(value) {
    if (!value) {
      return "--";
    }

    return new Date(value).toLocaleTimeString(
      "en-IN",
      {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      }
    );
  }

  function getCategoryNumber(
    notification,
    index
  ) {
    return (
      filteredNotifications
        .slice(0, index + 1)
        .filter(
          (item) =>
            item.category ===
            notification.category
        ).length
    );
  }

  return (
    <section className="notifications-page">

      <header className="notifications-hero">

        <img
          src={campusImage}
          alt=""
          aria-hidden="true"
          className="notifications-hero-image"
        />

        <div className="notifications-hero-overlay" />

        <div className="notifications-hero-content">

          <div className="notifications-hero-icon">
            <Bell size={43} />
          </div>

          <div className="notifications-hero-copy">

            <span className="notifications-kicker">
              UNIVERSITY UPDATES
            </span>

            <h1>
              Notifications
            </h1>

            <p>
              Important announcements and updates
              from the university.
            </p>

          </div>

        </div>

      </header>

      {error && (
        <div className="notifications-error">

          <div className="notifications-error-message">
            <AlertCircle size={20} />

            <span>
              {error}
            </span>
          </div>

          <button
            type="button"
            onClick={loadNotifications}
          >
            <RefreshCw size={16} />
            Retry
          </button>

        </div>
      )}

      <div className="notifications-toolbar">

        <div className="notification-filter">

          <button
            type="button"
            className={
              selectedCategory === "All"
                ? "active"
                : ""
            }
            onClick={() =>
              setSelectedCategory("All")
            }
          >
            <Bell size={17} />

            <span>
              All
            </span>

            <span className="notification-filter-count">
              {notifications.length}
            </span>
          </button>

          {CATEGORY_LIST.map((category) => {
            const Icon =
              getCategoryIcon(category);

            const count =
              getCategoryCount(category);

            return (
              <button
                type="button"
                key={category}
                className={
                  selectedCategory ===
                  category
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setSelectedCategory(
                    category
                  )
                }
              >
                <Icon size={16} />

                <span>
                  {category}
                </span>

                <span className="notification-filter-count">
                  {count}
                </span>
              </button>
            );
          })}

        </div>

        <div className="notification-search-area">

          <div className="notification-search">

            <Search size={19} />

            <input
              type="text"
              value={searchText}
              onChange={(event) =>
                setSearchText(
                  event.target.value
                )
              }
              placeholder="Search notifications..."
            />

          </div>

          <button
            type="button"
            className="notification-sort"
          >
            <SlidersHorizontal size={16} />

            <span>
              Latest First
            </span>

            <span className="sort-chevron">
              ▾
            </span>
          </button>

        </div>

      </div>

      <div className="notifications-layout">

        <main className="notifications-main-card">

          <div className="notifications-main-heading">

            <div className="notifications-heading-icon">
              <Bell size={27} />
            </div>

            <div>
              <h2>
                All Notifications
              </h2>

              <p>
                Stay updated with the latest announcements,
                alerts and important information.
              </p>
            </div>

          </div>

          {loading ? (

            <div className="notifications-loading">

              <RefreshCw
                size={28}
                className="notification-spin"
              />

              <span>
                Loading notifications...
              </span>

            </div>

          ) : filteredNotifications.length === 0 ? (

            <div className="notifications-empty">

              <div className="notifications-empty-icon">
                <Bell size={36} />
              </div>

              <h3>
                No Notifications
              </h3>

              <p>
                There are no announcements available
                at the moment.
              </p>

            </div>

          ) : (

            <div className="notification-list">

              {filteredNotifications.map(
                (notification, index) => {

                  const category =
                    notification.category;

                  const categoryClass =
                    getCategoryClass(category);

                  const Icon =
                    getCategoryIcon(category);

                  const categoryNumber =
                    getCategoryNumber(
                      notification,
                      index
                    );

                  return (
                    <article
                      className={`notification-card ${categoryClass}`}
                      key={notification._id}
                    >

                      <div className="notification-card-icon">
                        <Icon size={25} />
                      </div>

                      <div className="notification-card-content">

                        <div className="notification-card-top">

                          <span
                            className={`notification-category ${categoryClass}`}
                          >
                            {category}{" "}
                            {categoryNumber}
                          </span>

                          <span className="notification-date">

                            <CalendarDays
                              size={15}
                            />

                            {formatDate(
                              notification.createdAt
                            )}

                          </span>

                        </div>

                        <h3>
                          {notification.title}
                        </h3>

                        <p>
                          {notification.message}
                        </p>

                        <div className="notification-card-footer">

                          <span>
                            <Building2
                              size={15}
                            />

                            University Announcement
                          </span>

                          <span>
                            <Clock3
                              size={15}
                            />

                            {formatTime(
                              notification.createdAt
                            )}
                          </span>

                        </div>

                      </div>

                      <div className="notification-important">
                        Important
                      </div>

                    </article>
                  );
                }
              )}

            </div>

          )}

        </main>

        <aside className="notifications-sidebar">

          <div className="notification-summary-card">

            <div className="summary-heading">

              <div className="summary-heading-icon">
                <Bell size={25} />
              </div>

              <div>
                <h2>
                  Notification Summary
                </h2>

                <p>
                  Overview of your notifications
                </p>
              </div>

            </div>

            <div className="summary-grid">

              {categorySummary.map(
                ({ category, count }) => {

                  const Icon =
                    getCategoryIcon(
                      category
                    );

                  return (
                    <button
                      type="button"
                      key={category}
                      className={`summary-item ${getCategoryClass(
                        category
                      )}`}
                      onClick={() =>
                        setSelectedCategory(
                          category
                        )
                      }
                    >

                      <div className="summary-icon">
                        <Icon size={20} />
                      </div>

                      <div className="summary-number">
                        {count}
                      </div>

                      <span>
                        {category}
                      </span>

                    </button>
                  );
                }
              )}

            </div>

          </div>

          <div className="important-notice-card">

            <div className="notice-heading">

              <div className="notice-icon">
                <Info size={24} />
              </div>

              <div>
                <h2>
                  Important Notice
                </h2>
              </div>

            </div>

            <div className="notice-list">

              <div className="notice-item">

                <CheckCircle2 size={18} />

                <span>
                  Check notifications regularly
                  for important updates.
                </span>

              </div>

              <div className="notice-item">

                <CheckCircle2 size={18} />

                <span>
                  Exam schedules, results and
                  academic notices will be posted here.
                </span>

              </div>

              <div className="notice-item">

                <CheckCircle2 size={18} />

                <span>
                  Enable email notifications to
                  never miss an update.
                </span>

              </div>

            </div>

          </div>

        </aside>

      </div>

    </section>
  );
}