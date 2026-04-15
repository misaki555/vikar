import React, { useState } from "react";
import Button from "../components/Button";
import Input from "../components/Input";
import Card from "../components/Card";

export default function SetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");


  //Get token from URL
  const token = new URLSearchParams(window.location.search).get("token");

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

   
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    
    if (!token) {
      setError("Invalid invite link");
      return;
    }

    try {
      const response = await fetch("/api/auth/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password })
      });

if (!response.ok) {
  const text = await response.text();
  if (text.includes("token")) {
    setError("Invalid or expired link");
  } else {
    setError("Password does not meet requirements: min 6 characters, 1 uppercase, 1 number, 1 special character (!@#$...)");
  }
  return;
}


      
      window.location.href = "/";

    } catch {
      setError("Could not connect to server");
    }
  };

  return (
    <div style={page}>
      <Card>
        <h1 style={title}>Set Password</h1>
        <form onSubmit={handleSubmit} style={form}>
          <Input
            id="password"
            type="password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            id="confirm"
            type="password"
            placeholder="Confirm password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
          <Button variant="primary" fullWidth type="submit">
            Set Password
          </Button>
        </form>
      </Card>
    </div>
  );
}

const page: React.CSSProperties = {
  width: "100vw",
  height: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "#f5f7fa",
};

const title: React.CSSProperties = {
  fontSize: "24px",
  marginBottom: "20px",
  textAlign: "center",
};

const form: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};
