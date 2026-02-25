import { useEffect, useState } from "react";
import api from "./services/api";

function App() {
  const [backendStatus, setBackendStatus] = useState<string>("checking...");

  useEffect(() => {
    api.get("/health")
      .then(() => setBackendStatus("connected"))
      .catch(() => setBackendStatus("not reachable"));
  }, []);

  return (
    <>
      <h1>Hello World!</h1>
      <p>Backend: {backendStatus}</p>
    </>
  );
}

export default App;
