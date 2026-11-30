import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import axios from "axios";

import {
  BrainCircuit,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LoaderCircle,
  ShieldCheck,
  Database,
  Sparkles,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import "./LoginPage.css";

import "./AuthNotifications.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    login,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [successMessage, setSuccessMessage] = useState(
    () =>
      location.state?.registrationSuccess === true
        ? "Account created successfully. Please sign in."
        : ""
  );


  // Clear registration state from browser history
  useEffect(() => {
    if (location.state?.registrationSuccess === true) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location.pathname, location.state, navigate]);


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      navigate("/dashboard", { replace: true });

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;

        if (typeof detail === "string") {
          setError(detail);

        } else if (!err.response) {
          setError(
            "Unable to connect to the server. Please try again."
          );

        } else if (err.response.status === 401) {
          setError("Invalid email or password.");

        } else {
          setError("Login failed. Please try again.");
        }

      } else {
        setError("An unexpected error occurred.");
      }

    } finally {
      setIsSubmitting(false);
    }
  }


  if (isLoading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spinner" size={32} />
        <p>Loading your workspace...</p>
      </div>
    );
  }


  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }


  return (
    <div className="login-page">

      <section className="login-brand-panel">

        <div className="login-brand">
          <BrainCircuit size={36} />
          <span>Enterprise RAG</span>
        </div>

        <div className="login-brand-content">

          <h1>
            Your knowledge.
            <br />
            Intelligent answers.
          </h1>

          <p>
            Transform enterprise documents into actionable
            insights with AI-powered search and retrieval.
          </p>

          <div className="login-features">

            <div className="login-feature">
              <ShieldCheck size={22} />
              <span>Secure multi-tenant architecture</span>
            </div>

            <div className="login-feature">
              <Database size={22} />
              <span>Intelligent document retrieval</span>
            </div>

            <div className="login-feature">
              <Sparkles size={22} />
              <span>AI-powered answers</span>
            </div>

          </div>

        </div>

        <div className="login-brand-footer">
          Enterprise RAG Knowledge Assistant
        </div>

      </section>


      <section className="login-form-panel">

        <div className="login-form-container">

          <div className="login-heading">
            <h2>Welcome back</h2>
            <p>Sign in to your workspace</p>
          </div>


          {/* Registration success notification */}

          {successMessage && (
            <div
              className="login-success"
              role="status"
            >
              <CheckCircle size={20} />
              <span>{successMessage}</span>
            </div>
          )}


          {/* Authentication error notification */}

          {error && (
            <div className="login-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}


          <form
            className="login-form"
            onSubmit={handleSubmit}
          >

            <div className="login-field">

              <label htmlFor="email">
                Email address
              </label>

              <div className="login-input-wrapper">

                <Mail size={20} />

                <input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  autoComplete="email"
                  maxLength={255}
                  disabled={isSubmitting}
                  required
                />

              </div>

            </div>


            <div className="login-field">

              <label htmlFor="password">
                Password
              </label>

              <div className="login-input-wrapper">

                <Lock size={20} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword
                    ? <EyeOff size={20} />
                    : <Eye size={20} />}
                </button>

              </div>

            </div>


            <button
              type="submit"
              className="login-submit-button"
              disabled={isSubmitting}
            >

              {isSubmitting ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="spinner"
                  />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}

            </button>

          </form>


          <div className="login-signup-link">
            Don't have an account?{" "}
            <Link to="/register">
              Sign up
            </Link>
          </div>

        </div>

      </section>

    </div>
  );
}