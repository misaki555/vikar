import { Routes, Route } from "react-router-dom";
import FrontPage from "./pages/frontpage";
import HomePage from "./pages/homepage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<FrontPage />} />
      <Route path="/home" element={<HomePage />} />
    </Routes>
  );

}

export default App;
