import { Routes, Route, Navigate } from "react-router-dom";
import FrontPage from "./pages/frontpage";
import HomePage from "./pages/homepage";
import AdminPage from "./pages/adminpage";
import SetPasswordPage from "./pages/SetPasswordPage";




function App() {
  const token = localStorage.getItem("token");

  return (
    <Routes>
      <Route path="/" element={<FrontPage />} />
      <Route path="/home" element={token ? <HomePage /> : <Navigate to="/" />} />
      <Route path="/admin" element={token ? <AdminPage /> : <Navigate to="/" />} />
      <Route path="/set-password" element={<SetPasswordPage />} />
    </Routes>
  );
}

export default App;

