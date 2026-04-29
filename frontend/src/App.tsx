import { Routes, Route, Navigate } from "react-router-dom";
import type { ReactElement } from "react";
import FrontPage from "./pages/frontpage";
import HomePage from "./pages/homepage";
import SetPasswordPage from "./pages/SetPasswordPage";
import OpretBruger from "./pages/opretBruger";
import SubtitutePage from "./pages/subtitutepage";
import AbsencePage from "./pages/absencepage";
import AdminHomePage from "./pages/adminHomePage";
import AbsenceRequestPage from "./pages/AbsenceRequestPage";
import AbsenceApprovalsPage from "./pages/AbsenceApprovalsPage";
import StaffPage from "./pages/StaffPage";
import MyAbsenceRequestsPage from "./pages/MyAbsenceRequestsPage";

function PrivateRoute({ children, allowedRoles }: { children: ReactElement; allowedRoles?: string[] }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(role ?? "")) return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<FrontPage />} />
      <Route path="/set-password" element={<SetPasswordPage />} />

      <Route path="/home"             element={<PrivateRoute allowedRoles={["Supervisor", "Staff"]}><HomePage /></PrivateRoute>} />
      <Route path="/opret-bruger"     element={<PrivateRoute allowedRoles={["Admin"]}><OpretBruger /></PrivateRoute>} />
      <Route path="/subtitute"        element={<PrivateRoute allowedRoles={["Substitute"]}><SubtitutePage /></PrivateRoute>} />
      <Route path="/absent-list"      element={<PrivateRoute><AbsencePage /></PrivateRoute>} />
      <Route path="/admin"            element={<PrivateRoute allowedRoles={["Admin"]}><AdminHomePage /></PrivateRoute>} />
      <Route path="/admin-home"       element={<PrivateRoute allowedRoles={["Admin"]}><AdminHomePage /></PrivateRoute>} />
      <Route path="/absence-request"  element={<PrivateRoute><AbsenceRequestPage /></PrivateRoute>} />
      <Route path="/absence-approvals" element={<PrivateRoute><AbsenceApprovalsPage /></PrivateRoute>} />
      <Route path="/staff"            element={<PrivateRoute><StaffPage /></PrivateRoute>} />
      <Route path="/my-requests"      element={<PrivateRoute><MyAbsenceRequestsPage /></PrivateRoute>} />
    </Routes>
  );
}

export default App;
