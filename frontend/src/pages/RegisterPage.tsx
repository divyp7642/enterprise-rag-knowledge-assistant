import { useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import axios from "axios";

import {
  BrainCircuit,
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import "./LoginPage.css";
import "./RegisterPage.css";


export default function RegisterPage() {
  const navigate = useNavigate();

  const {
    register,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const [organizationName, setOrganizationName] =
    useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] = useState("");


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    const normalizedOrganization =
      organizationName.trim();

    const normalizedEmail =
      email.trim().toLowerCase();


    // Organization validation
    if (
      normalizedOrganization.length < 2 ||
      normalizedOrganization.length > 255
    ) {
      setError(
        "Organization name must contain 2–255 characters."
      );
      return;
    }


    // Email validation
    if (
      normalizedEmail.length < 3 ||
      normalizedEmail.length > 255 ||
      !/^[^\s@]+@[^\s@]+$/.test(normalizedEmail)
    ) {
      setError("Please enter a valid email address.");
      return;
    }


    // Password validation
    if (
      password.length < 12 ||
      password.length > 128
    ) {
      setError(
        "Password must contain 12–128 characters."
      );
      return;
    }


    // Password confirmation
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }


    setIsSubmitting(true);

    try {
      await register({
        organization_name: normalizedOrganization,
        email: normalizedEmail,
        password,
      });

      navigate("/login", {
        replace: true,
        state: {
          registrationSuccess: true,
          message:
            "Account created successfully. Please sign in.",
        },
      });

    } catch (err: unknown) {

      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;

        if (typeof detail === "string") {
          setError(detail);

        } else if (Array.isArray(detail)) {
          const messages = detail
            .map(
              (item: { msg?: string }) =>
                item.msg || "Invalid input"
            )
            .join(". ");

          setError(messages);

        } else if (!err.response) {
          setError(
            "Unable to connect to the server. Please try again."
          );

        } else if (err.response.status === 409) {
          setError(
            "An account or organization with these details already exists."
          );

        } else {
          setError(
            "Registration failed. Please try again."
          );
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
        <LoaderCircle
          className="spinner"
          size={32}
        />
        <p>Loading your workspace...</p>
      </div>
    );
  }


  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }


  return (
    <div className="login-page register-page">

      {/* Branding panel */}

      <section className="login-brand-panel">

        <div className="login-brand">
          <BrainCircuit size={36} />
          <span>Enterprise RAG</span>
        </div>

        <div className="login-brand-content">

          <h1>
            Build your intelligent workspace.
          </h1>

          <p>
            Create a secure environment for your
            organization's knowledge and documents.
          </p>

          <div className="login-features">

            <div className="login-feature">
              <Building2 size={22} />
              <span>
                Dedicated organization workspace
              </span>
            </div>

            <div className="login-feature">
              <ShieldCheck size={22} />
              <span>Secure document isolation</span>
            </div>

            <div className="login-feature">
              <Sparkles size={22} />
              <span>
                AI-powered knowledge assistant
              </span>
            </div>

          </div>

        </div>

        <div className="login-brand-footer">
          Enterprise RAG Knowledge Assistant
        </div>

      </section>


      {/* Registration panel */}

      <section className="login-form-panel">

        <div className="login-form-container register-form-container">

          <div className="login-heading">
            <h2>Create your account</h2>
            <p>Start your enterprise workspace</p>
          </div>


          {error && (
            <div className="login-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}


          <form
            className="login-form register-form"
            onSubmit={handleSubmit}
          >

            {/* Organization name */}

            <div className="login-field">

              <label htmlFor="organization">
                Organization name
              </label>

              <div className="login-input-wrapper">

                <Building2 size={20} />

                <input
                  id="organization"
                  type="text"
                  placeholder="Acme Technologies"
                  value={organizationName}
                  onChange={(event) =>
                    setOrganizationName(
                      event.target.value
                    )
                  }
                  autoComplete="organization"
                  minLength={2}
                  maxLength={255}
                  disabled={isSubmitting}
                  required
                />

              </div>

            </div>


            {/* Email address */}

            <div className="login-field">

              <label htmlFor="register-email">
                Email address
              </label>

              <div className="login-input-wrapper">

                <Mail size={20} />

                <input
                  id="register-email"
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


            {/* Password */}

            <div className="login-field">

              <label htmlFor="register-password">
                Password
              </label>

              <div className="login-input-wrapper">

                <Lock size={20} />

                <input
                  id="register-password"
                  type={
                    showPassword ? "text" : "password"
                  }
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  aria-describedby="password-hint"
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

              <span
                id="password-hint"
                className="register-password-hint"
              >
                Minimum 12 characters
              </span>

            </div>


            {/* Confirm password */}

            <div className="login-field">

              <label htmlFor="confirm-password">
                Confirm password
              </label>

              <div className="login-input-wrapper">

                <Lock size={20} />

                <input
                  id="confirm-password"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(
                      event.target.value
                    )
                  }
                  autoComplete="new-password"
                  maxLength={128}
                  disabled={isSubmitting}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirmation password"
                      : "Show confirmation password"
                  }
                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                >
                  {showConfirmPassword
                    ? <EyeOff size={20} />
                    : <Eye size={20} />}
                </button>

              </div>

            </div>


            {/* Submit button */}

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
                  Creating account...
                </>
              ) : (
                "Create account"
              )}

            </button>

          </form>


          <div className="login-signup-link">
            Already have an account?{" "}
            <Link to="/login">
              Sign in
            </Link>
          </div>

        </div>

      </section>

    </div>
  );
}