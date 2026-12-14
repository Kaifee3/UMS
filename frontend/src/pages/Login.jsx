import React, { useState } from "react";
import {
  useLocation,
  useNavigate
} from "react-router-dom";

import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import campusImage from "../public/Indira University Campus Entrance.png";
import universityLogo from "../public/university logo.webp";

import "./Login.css";

export default function Login() {
  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  }

  async function submit(event) {
    event.preventDefault();

    setError("");
    setBusy(true);

    try {
      const loggedInUser = await login(
        form.email.trim(),
        form.password
      );

      if (!loggedInUser) {
        throw new Error(
          "Login failed. User information was not returned."
        );
      }

      const role = String(
        loggedInUser.role || ""
      ).toLowerCase();

      const requestedPath =
        location.state?.from?.pathname ||
        location.state?.from ||
        null;

      if (requestedPath) {
        navigate(requestedPath, {
          replace: true
        });
        return;
      }

      if (role === "admin") {
        navigate("/admin", {
          replace: true
        });
        return;
      }

      if (role === "teacher") {
        navigate("/teacher", {
          replace: true
        });
        return;
      }

      if (role === "student") {
        navigate("/", {
          replace: true
        });
        return;
      }

      setError(
        "Your account role is not configured correctly."
      );
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to sign in. Please check your email and password."
      );
    } finally {
      setBusy(false);
    }
  }

  function handleMicrosoftLogin() {
    setError(
      "Microsoft account login is not configured yet."
    );
  }

  function handleForgotPassword() {
    setError(
      "Password recovery is not configured yet."
    );
  }

  return (
    <main className="login-page">

      <img
        className="campus-background"
        src={campusImage}
        alt="Indira University Campus"
      />

      <div className="login-overlay"></div>

      <section className="login-left">

        <div className="university-brand">

          <div className="university-logo-wrapper">

            <img
              src={universityLogo}
              alt="Indira University"
              className="university-logo"
            />

          </div>

          <p className="brand-subtitle">
            Unified Management System
          </p>

        </div>

      </section>

      <section className="login-right">

        <form
          className="login-card"
          onSubmit={submit}
        >

          <div className="card-accent"></div>

          <div className="login-header">

            <h2>
              Welcome Back
            </h2>

            <p>
              Sign in to your UMS account
            </p>

          </div>

          {error && (
            <div
              className="login-error"
              role="alert"
            >
              {error}
            </div>
          )}

          <div className="form-group">

            <label htmlFor="email">
              Email address
            </label>

            <div className="login-input-wrapper">

              <Mail
                className="login-input-icon"
                size={20}
                strokeWidth={2}
                aria-hidden="true"
              />

              <input
                id="email"
                name="email"
                required
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(event) =>
                  updateField(
                    "email",
                    event.target.value
                  )
                }
              />

            </div>

          </div>

          <div className="form-group">

            <label htmlFor="password">
              Password
            </label>

            <div className="login-input-wrapper">

              <Lock
                className="login-input-icon"
                size={20}
                strokeWidth={2}
                aria-hidden="true"
              />

              <input
                id="password"
                name="password"
                required
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(event) =>
                  updateField(
                    "password",
                    event.target.value
                  )
                }
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(
                    (current) => !current
                  )
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >

                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}

              </button>

            </div>

          </div>

          <div className="login-options">

            <label className="remember-me">

              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) =>
                  setRememberMe(
                    event.target.checked
                  )
                }
              />

              <span>
                Remember me
              </span>

            </label>

            <button
              type="button"
              className="forgot-password"
              onClick={handleForgotPassword}
            >
              Forgot password?
            </button>

          </div>

          <button
            type="submit"
            className="sign-in-btn"
            disabled={busy}
          >

            {busy ? (
              <span>
                Signing in...
              </span>
            ) : (
              <>
                <span>
                  Sign In
                </span>

                <ArrowRight size={19} />
              </>
            )}

          </button>

          <div className="divider">

            <span></span>

            <p>
              OR
            </p>

            <span></span>

          </div>

          <button
            type="button"
            className="microsoft-btn"
            onClick={handleMicrosoftLogin}
          >

            <span
              className="microsoft-logo"
              aria-hidden="true"
            >
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </span>

            <span>
              Continue with Microsoft account
            </span>

          </button>

          <p className="login-help">
            Use your university account credentials
            to access the Unified Management System.
          </p>

        </form>

      </section>

    </main>
  );
}