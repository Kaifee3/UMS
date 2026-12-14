import React from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  GraduationCap,
  FileText,
  RotateCcw,
  ArrowRight,
  Megaphone,
  CalendarDays,
  Clock3,
  CheckCircle2,
  Bell,
  Sparkles,
  TrendingUp
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import campusImage from "../public/Indira University Campus Entrance.png";

import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const studentName =
    user?.name ||
    user?.fullName ||
    user?.studentName ||
    "Md Abubashar";

  const announcements = [
    {
      icon: CalendarDays,
      title: "End Semester Examination Schedule Released",
      description:
        "Check your examination timetable for the upcoming semester.",
      date: "15 Mar 2025"
    },
    {
      icon: GraduationCap,
      title: "Library Resources Updated",
      description:
        "New e-books and research papers are now available.",
      date: "12 Mar 2025"
    },
    {
      icon: CheckCircle2,
      title: "Student Feedback Portal Open",
      description:
        "Share your feedback to help us improve.",
      date: "10 Mar 2025"
    }
  ];

  const quickActions = [
    {
      title: "Result & ML Analytics",
      description:
        "View semester trends and a model-based performance prediction.",
      icon: BarChart3,
      className: "blue",
      path: "/results"
    },
    {
      title: "My Academic Profile",
      description:
        "View your course, semester and profile information.",
      icon: GraduationCap,
      className: "green",
      path: "/student/academic"
    },
    {
      title: "Fees & Payment",
      description:
        "Check your fee details and payment status.",
      icon: FileText,
      className: "orange",
      path: "/student/fees"
    },
    {
      title: "Readmission",
      description:
        "Apply and track your readmission status.",
      icon: RotateCcw,
      className: "purple",
      path: "/student/readmission"
    }
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div className="dashboard-page">

      <section className="dashboard-hero">

        <img
          src={campusImage}
          alt="Indira University Campus"
          className="dashboard-campus-image"
        />

        <div className="dashboard-hero-overlay"></div>

        <div className="dashboard-hero-content">

          <div className="hero-label">
            STUDENT PORTAL
          </div>

          <h1>
            Welcome, {studentName}
            <span className="welcome-hand">👋</span>
          </h1>

          <h2>
            Your academic journey, in one place.
          </h2>

          <p>
            Check your results, track performance and explore
            your predicted academic outcome with ease.
          </p>

          <button
            className="hero-button"
            onClick={() => handleNavigation("/results")}
          >
            <BarChart3 size={19} />
            <span>View Result Analytics</span>
            <ArrowRight size={19} />
          </button>

        </div>

      </section>


      <section className="quick-actions">

        {quickActions.map((item) => {

          const Icon = item.icon;

          return (
            <button
              key={item.title}
              className={`quick-card ${item.className}`}
              onClick={() => handleNavigation(item.path)}
            >

              <div className="quick-icon">
                <Icon size={29} />
              </div>

              <div className="quick-content">

                <h3>
                  {item.title}
                </h3>

                <p>
                  {item.description}
                </p>

              </div>

              <span className="quick-arrow">
                <ArrowRight size={18} />
              </span>

            </button>
          );
        })}

      </section>


      <section className="dashboard-grid">

        <div className="performance-card">

          <div className="section-heading">

            <div className="section-title">

              <div className="section-icon">
                <TrendingUp size={25} />
              </div>

              <div>
                <h2>
                  Academic Performance Prediction
                </h2>

                <p>
                  Model-based analysis of your academic journey
                </p>
              </div>

            </div>

            <select className="semester-select">
              <option>
                Current Semester
              </option>
              <option>
                Semester 1
              </option>
              <option>
                Semester 2
              </option>
              <option>
                Semester 3
              </option>
              <option>
                Semester 4
              </option>
            </select>

          </div>


          <div className="performance-body">

            <div className="prediction-circle">

              <svg
                className="prediction-ring"
                viewBox="0 0 140 140"
              >

                <circle
                  cx="70"
                  cy="70"
                  r="57"
                  className="ring-background"
                />

                <circle
                  cx="70"
                  cy="70"
                  r="57"
                  className="ring-progress"
                />

              </svg>

              <div className="prediction-value">
                <strong>78%</strong>

                <span>
                  Predicted
                  <br />
                  Performance
                </span>
              </div>

            </div>


            <div className="insights-box">

              <div className="insights-title">
                <Sparkles size={18} />
                <span>Performance Insights</span>
              </div>

              <div className="insight-item">
                <span className="insight-dot green-dot"></span>
                <span>
                  You are on track for a good performance.
                </span>
              </div>

              <div className="insight-item">
                <span className="insight-dot blue-dot"></span>
                <span>
                  Keep focusing on core subjects.
                </span>
              </div>

              <div className="insight-item">
                <span className="insight-dot yellow-dot"></span>
                <span>
                  Try to improve in low-performing areas.
                </span>
              </div>

              <div className="insight-item">
                <span className="insight-dot purple-dot"></span>
                <span>
                  Maintain regular study patterns.
                </span>
              </div>

            </div>

          </div>

        </div>


        <div className="right-dashboard-column">

          <div className="announcements-card">

            <div className="card-heading">

              <div className="heading-left">
                <Megaphone size={21} />
                <h2>Latest Announcements</h2>
              </div>

              <button>
                View All
              </button>

            </div>


            <div className="announcement-list">

              {announcements.map((item) => {

                const Icon = item.icon;

                return (
                  <div
                    className="announcement-item"
                    key={item.title}
                  >

                    <div className="announcement-icon">
                      <Icon size={17} />
                    </div>

                    <div className="announcement-content">

                      <h3>
                        {item.title}
                      </h3>

                      <p>
                        {item.description}
                      </p>

                    </div>

                    <span className="announcement-date">
                      {item.date}
                    </span>

                  </div>
                );
              })}

            </div>

          </div>


          <div className="events-card">

            <div className="card-heading">

              <div className="heading-left">
                <CalendarDays size={21} />
                <h2>Upcoming Events</h2>
              </div>

              <button>
                View All
              </button>

            </div>


            <div className="event-item">

              <div className="event-date">

                <strong>
                  20
                </strong>

                <span>
                  MAR
                </span>

              </div>

              <div className="event-details">

                <h3>
                  Mid Semester Examination
                </h3>

                <p>
                  Semester 4 – Main Block
                </p>

              </div>

              <div className="event-time">
                <Clock3 size={15} />
                <span>10:00 AM</span>
              </div>

            </div>

          </div>

        </div>

      </section>


      <section className="recent-activity-card">

        <div className="card-heading">

          <div className="heading-left">
            <Clock3 size={21} />
            <h2>Your Recent Activity</h2>
          </div>

          <button>
            View All
          </button>

        </div>


        <div className="activity-list">

          <div className="activity-item">

            <div className="activity-icon blue">
              <BarChart3 size={18} />
            </div>

            <div>
              <h3>
                Result analytics viewed
              </h3>

              <p>
                You checked your academic performance analytics.
              </p>
            </div>

            <span>
              Today
            </span>

          </div>


          <div className="activity-item">

            <div className="activity-icon green">
              <GraduationCap size={18} />
            </div>

            <div>
              <h3>
                Academic profile updated
              </h3>

              <p>
                Your academic information was recently updated.
              </p>
            </div>

            <span>
              Yesterday
            </span>

          </div>


          <div className="activity-item">

            <div className="activity-icon purple">
              <Bell size={18} />
            </div>

            <div>
              <h3>
                New notification received
              </h3>

              <p>
                You have a new university notification.
              </p>
            </div>

            <span>
              2 days ago
            </span>

          </div>

        </div>

      </section>

    </div>
  );
}