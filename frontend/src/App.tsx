import { Routes, Route, Navigate } from "react-router-dom";
import FrontPage from "./pages/frontpage";
import HomePage from "./pages/homepage";

function App() {
  const token = localStorage.getItem("token");

  return (
    <Routes>
      <Route path="/" element={<FrontPage />} />
      <Route path="/home" element={token ? <HomePage /> : <Navigate to="/" />} />
    </Routes>
  );
}

export default App;
