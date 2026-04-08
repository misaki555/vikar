import React, { useState } from "react";
import Button from "../components/Button";
import Input from "../components/Input";
import Card from "../components/Card";

export default function SetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: connect to backend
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
