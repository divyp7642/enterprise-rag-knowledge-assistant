import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import DocumentsPage from "./pages/DocumentsPage";
import AssistantPage from "./pages/AssistantPage";

import ProtectedRoute from "./components/ProtectedRoute";
import WorkspaceLayout from "./layouts/WorkspaceLayout";


export default function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Public routes */}

      <Route path="/login" element={<LoginPage />} />

      <Route path="/register" element={<RegisterPage />} />


      {/* Protected workspace routes */}

      <Route element={<ProtectedRoute />}>

        <Route element={<WorkspaceLayout />}>

          <Route
            path="/dashboard"
            element={<DashboardPage />}
          />

          <Route
            path="/documents"
            element={<DocumentsPage />}
          />

          <Route
            path="/assistant"
            element={<AssistantPage />}
          />

        </Route>

      </Route>


      {/* Fallback route */}

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />

    </Routes>
  );
}