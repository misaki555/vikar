import React from "react";

export default function FrontPage() {
  return (
    <div style={page}>
      <div style={hero}>
        <h1 style={title}>Velkommen til En Hjælpende Hånd</h1>

        <p style={subtitle}>
          Platformen hvor virksomheder og vikarer mødes hurtigt og nemt.
        </p>

        <div style={buttons}>
          <button style={login}>Log ind</button>
          <button style={register}>Opret bruger</button>
        </div>
      </div>
    </div>
  );
}

const page: React.CSSProperties = {
  width: "100vw",
  height: "100vh",
  backgroundColor: "#ffffff",
  display: "flex",
  justifyContent: "center",
  alignItems: "center"
};

const hero: React.CSSProperties = {
  backgroundColor: "#e8f3ff",
  padding: "60px",
  borderRadius: "14px",
  textAlign: "center",
  boxShadow: "0 6px 20px rgba(0,0,0,0.08)"
};

const title: React.CSSProperties = {
  fontSize: "42px",
  color: "#1e3a5f",
  marginBottom: "10px"
};

const subtitle: React.CSSProperties = {
  fontSize: "18px",
  color: "#4a6b8a",
  marginBottom: "30px"
};

const buttons: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  gap: "12px"
};

const login: React.CSSProperties = {
  padding: "12px 22px",
  backgroundColor: "#3b82f6",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

const register: React.CSSProperties = {
  padding: "12px 22px",
  backgroundColor: "#dbeafe",
  color: "#1e3a5f",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};
