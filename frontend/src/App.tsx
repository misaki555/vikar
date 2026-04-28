import { Routes, Route, Navigate } from "react-router-dom";
import FrontPage from "./pages/frontpage";
import HomePage from "./pages/homepage";
//import AdminPage from "./pages/adminpage";
import SetPasswordPage from "./pages/SetPasswordPage";
import OpretBruger from "./pages/opretBruger";
import SubtitutePage from "./pages/subtitutepage";
import AbsencePage from "./pages/absencepage";
import AdminHomePage from "./pages/adminHomePage";
import AbsenceRequestPage from "./pages/AbsenceRequestPage";
import AbsenceApprovalsPage from "./pages/AbsenceApprovalsPage";
import StaffPage from "./pages/StaffPage"; 
import MyAbsenceRequestsPage from "./pages/MyAbsenceRequestsPage";





function App() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  return (
    <Routes>
      <Route path="/" element={<FrontPage />} />
      <Route path="/home" element={token ? <HomePage /> : <Navigate to="/" />} /> 
      <Route path="/set-password" element={<SetPasswordPage />} />
      <Route path="/opret-bruger" element={token ? <OpretBruger /> : <Navigate to="/" />} />
      <Route path="/subtitute" element={token && role === "Substitute"? <SubtitutePage /> : <Navigate to="/" />} />
      <Route path="/absent-list" element={token ? <AbsencePage /> : <Navigate to="/" />} />
      <Route path="/admin-home" element={token ? <AdminHomePage /> : <Navigate to="/" />} />
      <Route path="/admin" element={token ? <AdminHomePage /> : <Navigate to="/" />} />
      <Route path="/absence-request" element={token ? <AbsenceRequestPage /> : <Navigate to="/" />} />
      <Route path="/absence-approvals" element={token ? <AbsenceApprovalsPage /> : <Navigate to="/" />} />
      <Route path="/staff" element={token ? <StaffPage /> : <Navigate to="/" />} />
      <Route path="/my-requests" element={token ? <MyAbsenceRequestsPage /> : <Navigate to="/" />} />
    </Routes>
  );
}

export default App;

