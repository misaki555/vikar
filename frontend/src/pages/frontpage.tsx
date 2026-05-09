import React, { useState } from "react";
import Button from "../components/Button";
import Input from "../components/Input";
import Card from "../components/Card";
import { colors, fonts, fontSizes, spacing } from "../styles/theme";

export default function FrontPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      alert("Forkert email eller adgangskode");
      return;
    }

    const data = await response.json();
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    localStorage.setItem("email", data.email);
    
    // Redirect based on role
    if (data.role === "Admin") {
    window.location.href = "/admin";
    } else if (data.role === "Supervisor") {
    window.location.href = "/home";
    } else if (data.role === "Staff") {
    window.location.href = "/staff";
    } else if (data.role === "Substitute") {
    window.location.href = "/substitute";
    } else {
    window.location.href = "/home";
    }

  } catch {
    alert("Kunne ikke forbinde til serveren");
  }
};


  return (
    <div style={page}>
      <Card style={{ backgroundColor: colors.cardBg }} >
        <h1 style={title}>Velkommen til En Hjælpende Hånd</h1>
        <p style={subtitle}>
          Platformen hvor virksomheder og vikarer mødes hurtigt og nemt.
        </p>
        <form onSubmit={handleLogin} style={form}>
          <Input
            id="email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <Input
            id="password"
            type="password"
            placeholder="Adgangskode"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          <Button variant="primary" fullWidth type="submit" style={{ marginTop: "4px" }}>
            Log ind
          </Button>
        </form>
      </Card>
    </div>
  );
}

const page: React.CSSProperties = {
  width: "100vw",
  height: "100vh",
  backgroundColor: colors.pageBg,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  fontFamily: fonts.base,
};

const title: React.CSSProperties = {
  fontSize: fontSizes.title,
  color: colors.textDark,
  marginBottom: "10px",
};

const subtitle: React.CSSProperties = {
  fontSize: fontSizes.subtitle,
  color: colors.textMid,
  marginBottom: "30px",
};

const form: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: spacing.gap,
};
