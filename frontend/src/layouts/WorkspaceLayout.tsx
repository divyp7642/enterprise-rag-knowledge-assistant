import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  BrainCircuit,
  LayoutDashboard,
  Files,
  MessageSquare,
  LogOut,
  CircleUserRound,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import "../pages/DashboardPage.css";


export default function WorkspaceLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout } = useAuth();

  const pageTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/documents": "Documents",
    "/assistant": "AI Assistant",
  };

  const pageTitle =
    pageTitles[location.pathname] ?? "Workspace";


  function handleLogout() {
    logout();

    navigate("/login", {
      replace: true,
    });
  }


  return (
    <div className="dashboard-layout">

      {/* Sidebar */}

      <aside className="dashboard-sidebar">

        <div className="dashboard-brand">
          <BrainCircuit size={30} />
          <span>Enterprise RAG</span>
        </div>


        <nav
          className="dashboard-navigation"
          aria-label="Workspace navigation"
        >

          <p className="dashboard-nav-label">
            WORKSPACE
          </p>

          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) =>
              `dashboard-nav-item${isActive ? " active" : ""}`
            }
            style={{ textDecoration: "none" }}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/documents"
            className={({ isActive }) =>
              `dashboard-nav-item${isActive ? " active" : ""}`
            }
            style={{ textDecoration: "none" }}
          >
            <Files size={20} />
            <span>Documents</span>
          </NavLink>

          <NavLink
            to="/assistant"
            className={({ isActive }) =>
              `dashboard-nav-item${isActive ? " active" : ""}`
            }
            style={{ textDecoration: "none" }}
          >
            <MessageSquare size={20} />
            <span>AI Assistant</span>
          </NavLink>

        </nav>


        {/* Sidebar footer */}

        <div className="dashboard-sidebar-footer">

          <div className="dashboard-sidebar-user">

            <CircleUserRound size={32} />

            <div>
              <span className="dashboard-user-email">
                {user?.email}
              </span>

              <span className="dashboard-user-role">
                Workspace member
              </span>
            </div>

          </div>

          <button
            type="button"
            className="dashboard-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>

        </div>

      </aside>


      {/* Main workspace */}

      <main className="dashboard-main">

        <header className="dashboard-header">

          <h2>{pageTitle}</h2>

          <div className="dashboard-header-user">
            <CircleUserRound size={28} />
            <span>{user?.email}</span>
          </div>

        </header>


        <div className="dashboard-content">

          <Outlet />

          <footer className="dashboard-footer">
            Enterprise RAG Knowledge Assistant
          </footer>

        </div>

      </main>

    </div>
  );
}