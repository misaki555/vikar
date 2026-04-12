import React from "react";
import { useNavigate } from "react-router-dom";

export default function AdminPage() {
  const navigate = useNavigate();
  return (
    <div style={page}>
      <div style={card}>
        <h1 style={title}>Admin Dashboard</h1>

        <p style={subtitle}>
          Her kan du administrere brugere, jobs og systemet.
        </p>

        <div style={section}>
          <button style={button}>Se brugere</button>
          <button style={button}>Se jobopslag</button>
          <button style={button}>Indstillinger</button>
          <button style={button}
                  onClick={() => navigate("/opret-bruger")}>Opret bruger</button>
        </div>
      </div>
    </div>
  );
}

const page: React.CSSProperties = {
  width: "100vw",
  height: "100vh",
  backgroundColor: "#f5f7fa",
  display: "flex",
  justifyContent: "center",
  alignItems: "center"
};

const card: React.CSSProperties = {
  backgroundColor: "white",
  padding: "50px",
  borderRadius: "12px",
  boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
  textAlign: "center",
  minWidth: "300px"
};

const title: React.CSSProperties = {
  fontSize: "32px",
  marginBottom: "10px",
  color: "#1e3a5f"
};

const subtitle: React.CSSProperties = {
  fontSize: "16px",
  marginBottom: "30px",
  color: "#6b7280"
};

const section: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "12px"
};

const button: React.CSSProperties = {
  padding: "12px",
  backgroundColor: "#3b82f6",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};
