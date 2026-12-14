import React, {
  useEffect,
  useRef,
  useState
} from "react";

import {
  NavLink,
  Outlet,
  useNavigate
} from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  BarChart3,
  Users,
  UserPlus,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  BookOpen,
  Lightbulb,
  WalletCards,
  RotateCcw,
  CalendarDays,
  MessageSquare,
  Bell,
  CircleX,
  ChevronDown,
  ChevronRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import universityLogo from "../public/university logo.webp";

import "./Layout.css";

export default function Layout() {
  const {
    user,
    logout
  } = useAuth();

  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const accountRef = useRef(null);
  const navigate = useNavigate();

  const isStudent = user?.role === "student";

  useEffect(() => {
    function closeAccountMenu(event) {
      if (
        !accountRef.current?.contains(event.target)
      ) {
        setAccountOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      closeAccountMenu
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        closeAccountMenu
      );
    };
  }, []);

  const links = [
    {
      to: "/",
      label: "Dashboard",
      icon: LayoutDashboard,
      roles: [
        "admin",
        "teacher",
        "counselor",
        "student"
      ]
    },
    {
      to: "/profile",
      label: "My Profile",
      icon: UserRound,
      roles: ["student"]
    },
    {
      to: "/results",
      label: "Result & Analytics",
      icon: BarChart3,
      roles: ["student"]
    },
    {
      to: "/students",
      label: "Students",
      icon: Users,
      roles: [
        "admin",
        "teacher",
        "counselor"
      ]
    },
    {
      to: "/students/create",
      label: "Create Student",
      icon: UserPlus,
      roles: [
        "admin",
        "counselor"
      ]
    },
    {
      to: "/results/add",
      label: "Add Result",
      icon: BarChart3,
      roles: [
        "admin",
        "teacher"
      ]
    },
    {
      to: "/teacher/timetable",
      label: "TimeTable",
      icon: CalendarDays,
      roles: ["teacher"]
    },
    {
      to: "/teacher/feedback",
      label: "Student Feedback",
      icon: MessageSquare,
      roles: ["teacher"]
    },
    {
      to: "/teacher/notifications",
      label: "Notifications",
      icon: Bell,
      roles: ["teacher"]
    },
    {
      to: "/admin/fees",
      label: "Fee Management",
      icon: WalletCards,
      roles: ["admin"]
    },
    {
      to: "/admin/readmission",
      label: "Readmission",
      icon: RotateCcw,
      roles: ["admin"]
    },
    {
      to: "/admin/timetable",
      label: "TimeTable",
      icon: CalendarDays,
      roles: ["admin"]
    },
    {
      to: "/admin/feedback",
      label: "Student Feedback",
      icon: MessageSquare,
      roles: ["admin"]
    },
    {
      to: "/admin/notifications",
      label: "Notifications",
      icon: Bell,
      roles: ["admin"]
    },
    {
      to: "/admin/users",
      label: "Staff Management",
      icon: ShieldCheck,
      roles: ["admin"]
    }
  ];

  const studentLinks = [
    {
      to: "/profile",
      label: "Profile",
      icon: UserRound
    },
    {
      to: "/student/bank-details",
      label: "Bank Details",
      icon: BookOpen
    },
    {
      to: "/results",
      label: "Academic",
      icon: Lightbulb
    },
    {
      to: "/student/fees",
      label: "Fees",
      icon: WalletCards
    },
    {
      to: "/student/readmission",
      label: "Readmission",
      icon: RotateCcw
    },
    {
      to: "/student/timetable",
      label: "TimeTable",
      icon: CalendarDays
    },
    {
      to: "/student/feedback",
      label: "Faculty Feedback",
      icon: MessageSquare
    },
    {
      to: "/student/notifications",
      label: "Notification",
      icon: Bell
    },
    {
      to: "/student/admission-cancellation",
      label: "Admission cancellation",
      icon: CircleX
    }
  ];

  const adminLinks = links.filter(link =>
    link.roles.includes(user?.role)
  );

  function signOut() {
    logout();
    setAccountOpen(false);
    setOpen(false);
    navigate("/login");
  }

  return (
    <div
      className={`app-shell ${
        isStudent
          ? "student-shell"
          : "admin-shell"
      }`}
    >
      <aside
        className={`sidebar ${
          isStudent
            ? "student-sidebar"
            : "admin-sidebar"
        } ${open ? "open" : ""}`}
      >
        <div className="sidebar-brand-spacer"></div>

        <button
          className="mobile-close"
          onClick={() => setOpen(false)}
          type="button"
          aria-label="Close menu"
        >
          <X />
        </button>

        <nav>
          {(isStudent
            ? studentLinks
            : adminLinks
          ).map(
            ({
              to,
              label,
              icon: Icon
            }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setOpen(false)}
              >
                <Icon
                  size={
                    isStudent
                      ? 27
                      : 23
                  }
                />

                <span>
                  {label}
                </span>

                {!isStudent && (
                  <ChevronRight
                    className="admin-nav-arrow"
                    size={18}
                  />
                )}
              </NavLink>
            )
          )}
        </nav>

        <button
          className="logout-btn"
          onClick={signOut}
          type="button"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setOpen(true)}
              type="button"
              aria-label="Open menu"
            >
              <Menu />
            </button>

            <NavLink
              to="/"
              className="header-university-brand"
              aria-label="Go to Dashboard"
            >
              <img
                src={universityLogo}
                alt="Indira University"
                className="header-university-logo"
              />

              <span className="header-brand-divider"></span>

              <span className="header-system-name">
                Unified Management System
              </span>
            </NavLink>
          </div>

          <div className="topbar-right">
            <button
              className="notification-button"
              type="button"
              onClick={() =>
                navigate(
                  isStudent
                    ? "/student/notifications"
                    : user?.role === "admin"
                    ? "/admin/notifications"
                    : "/teacher/notifications"
                )
              }
              aria-label="Notifications"
            >
              <Bell size={20} />

              <span className="notification-dot">
                3
              </span>
            </button>

            <div
              className="account-menu"
              ref={accountRef}
            >
              <button
                className="user-chip"
                type="button"
                onClick={() =>
                  setAccountOpen(
                    current => !current
                  )
                }
                aria-expanded={accountOpen}
                aria-haspopup="menu"
              >
                <div className="avatar">
                  {user?.name
                    ?.slice(0, 2)
                    .toUpperCase() ||
                    "US"}
                </div>

                <div className="user-info">
                  <strong>
                    {user?.name || "User"}
                  </strong>

                  <small>
                    {user?.role || ""}
                  </small>
                </div>

                <ChevronDown size={15} />
              </button>

              {accountOpen && (
                <div className="account-dropdown">
                  <button
                    type="button"
                    onClick={signOut}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}