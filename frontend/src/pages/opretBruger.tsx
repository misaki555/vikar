import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function OpretBruger() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState<number>(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("token");


      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, firstName, lastName, role }),
      });

      //const data = await response.json();
      const text = await response.text();
      
      let data: any = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }

      if (!response.ok) {
        setError(
            typeof data === "string"
            ? data : data?.message || `Fejl fra server (${response.status})`
        );
        
        return;
      }

      setMessage("Invitation sendt til " + email);
      setEmail("");
      setFirstName("");
      setLastName("");
      setRole(1);
    } catch (err) {
      console.error(err);
      setError("Frontend kunne ikke kontakte backend");
    }
  };

  return (
    <div style={page}>
      <div style={card}>
        <button onClick={() => navigate("/admin")} style={backButton}>← Tilbage</button>
        <h1>Opret bruger</h1>

        <form onSubmit={handleCreateUser} style={form}>
          <label>Fornavn</label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            style={input}
          />

          <label>Efternavn</label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            style={input}
          />

          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={input}
          />

          <label>Rolle</label>
          <select
            value={role}
            onChange={(e) => setRole(Number(e.target.value))}
            style={input}
          >
            <option value={0}>Admin</option>
            <option value={1}>Supervisor</option>
            <option value={2}>Staff</option>
            <option value={3}>Substitute</option>
          </select>

          <button type="submit" style={button}>
            Opret bruger
          </button>
        </form>

        {message && <p style={{ color: "green" }}>{message}</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    </div>
  );
}

const page: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background: "#f4f6f8",
};

const card: React.CSSProperties = {
  background: "white",
  padding: "2rem",
  borderRadius: "12px",
  width: "400px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
};

const form: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
};

const input: React.CSSProperties = {
  padding: "0.75rem",
  borderRadius: "8px",
  border: "1px solid #ccc",
};

const backButton: React.CSSProperties = {
  marginBottom: "1rem",
  padding: "0.5rem 1rem",
  borderRadius: "8px",
  border: "1px solid #ccc",
  background: "transparent",
  cursor: "pointer",
};

const button: React.CSSProperties = {
  padding: "0.75rem",
  borderRadius: "8px",
  border: "none",
  background: "#1f4e79",
  color: "white",
  cursor: "pointer",
};
