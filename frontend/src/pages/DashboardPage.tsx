import { useNavigate } from "react-router-dom";

import {
  Building2,
  ShieldCheck,
  CircleUserRound,
  UploadCloud,
  Sparkles,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import "./DashboardPage.css";


export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <>
      <section className="dashboard-welcome">
        <h1>Welcome to your workspace</h1>

        <p>
          Manage your enterprise knowledge and discover
          intelligent answers in one place.
        </p>
      </section>


      {/* Workspace statistics */}

      <section className="dashboard-stats">

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon blue">
            <Building2 size={26} />
          </div>

          <div className="dashboard-stat-details">
            <p>Organization ID</p>
            <h3>{user?.organization_id ?? "—"}</h3>
          </div>
        </div>


        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon green">
            <ShieldCheck size={26} />
          </div>

          <div className="dashboard-stat-details">
            <p>Session status</p>
            <h3>Authenticated</h3>
          </div>
        </div>


        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon purple">
            <CircleUserRound size={26} />
          </div>

          <div className="dashboard-stat-details">
            <p>User ID</p>
            <h3>{user?.user_id ?? "—"}</h3>
          </div>
        </div>

      </section>


      {/* Quick actions */}

      <section className="dashboard-card">

        <h2>Quick actions</h2>

        <div className="dashboard-actions">

          <button
            type="button"
            className="dashboard-action"
            onClick={() => navigate("/documents")}
          >
            <UploadCloud size={26} />

            <div className="dashboard-action-text">
              <h3>Upload documents</h3>

              <p>
                Add knowledge to your organization's workspace.
              </p>
            </div>

            <ChevronRight size={20} />
          </button>


          <button
            type="button"
            className="dashboard-action"
            onClick={() => navigate("/assistant")}
          >
            <Sparkles size={26} />

            <div className="dashboard-action-text">
              <h3>Ask AI Assistant</h3>

              <p>
                Get intelligent answers from your
                enterprise documents.
              </p>
            </div>

            <ChevronRight size={20} />
          </button>

        </div>

      </section>


      {/* Account information */}

      <section className="dashboard-card">

        <h2>Account information</h2>

        <div className="dashboard-account-grid">

          <div className="dashboard-account-field">
            <span>Email address</span>
            <strong>{user?.email ?? "—"}</strong>
          </div>

          <div className="dashboard-account-field">
            <span>User ID</span>
            <strong>{user?.user_id ?? "—"}</strong>
          </div>

          <div className="dashboard-account-field">
            <span>Organization ID</span>
            <strong>{user?.organization_id ?? "—"}</strong>
          </div>

          <div className="dashboard-account-field">
            <span>Authentication method</span>
            <strong>JWT Bearer Token</strong>
          </div>

        </div>

      </section>
    </>
  );
}