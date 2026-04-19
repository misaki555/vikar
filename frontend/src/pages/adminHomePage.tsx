import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Card from "../components/Card";
import { fonts } from "../styles/theme";

type TabType = "users" | "houses" | "roles";

export default function AdminHomePage() {
  const [activeTab, setActiveTab] = useState<TabType>("users");
  const navigate = useNavigate();

  return (
    <div style={page}>
      <div style={layout}>

        {/* HEADER */}
        <div style={header}>
          <div>
            <h1 style={title}>Admin Dashboard</h1>
            <p style={subtitle}>Manage users, houses and roles</p>
          </div>
          <div style={headerActions}>
            <Button variant="secondary" onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("role");
              window.location.href = "/";
            }}>Logout</Button>
          </div>
        </div>

        {/* STATS */}
        <div style={grid}>
          <Card style={statCard}>
            <p style={statTitle}>Total Bruger</p>
            <p style={statNumber}>0</p>
          </Card>
          <Card style={statCard}>
            <p style={statTitle}>Huse</p>
            <p style={statNumber}>0</p>
          </Card>
          <Card style={statCard}>
            <p style={statTitle}>Aktive Vikarer</p>
            <p style={statNumber}>0</p>
          </Card>
        </div>

        {/* MANAGEMENT */}
        <Card>
          <h2 style={sectionTitle}>Management</h2>

          {/* Tabs */}
          <div style={tabs}>
            <div style={activeTab === "users" ? tabActive : tab}
               onClick={() => setActiveTab("users")}>Bruger</div>
            <div style={activeTab === "houses" ? tabActive : tab}
              onClick={() => setActiveTab("houses")}>Huse</div>
            <div style={activeTab === "roles" ? tabActive : tab}
              onClick={() => setActiveTab("roles")}>Roller</div>
          </div>

          {/* Tab content */}
          {activeTab === "users" && (
            <div style={placeholder}>
             <div style={section}>
          <button style={button}>Se brugere</button>
          <button style={button}>Se jobopslag</button>
          <button style={button}>Indstillinger</button>
          <button style={button}
                  onClick={() => navigate("/opret-bruger")}>Opret bruger</button>
        </div>
            </div>
          )}
          {activeTab === "houses" && (
            <div style={placeholder}>
              House management kommer her
            </div>
          )}
          {activeTab === "roles" && (
            <div style={placeholder}>
              Role management kommer her
            </div>
          )}
        </Card>

      </div>
    </div>
  );
}

const page: React.CSSProperties = {
  width: "100%",
  minHeight: "100vh",
  backgroundColor: "#e8f3ff",
  fontFamily: fonts.base,
};

const layout: React.CSSProperties = {
  width: "100%",
  maxWidth: "1400px",
  margin: "0 auto",
  padding: "40px 24px",
  display: "flex",
  flexDirection: "column",
  gap: "24px",
  boxSizing: "border-box",
};

const header: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const title: React.CSSProperties = { fontSize: "32px", margin: 0 };
const subtitle: React.CSSProperties = { color: "#6b7280", marginTop: "6px" };
const headerActions: React.CSSProperties = { display: "flex", gap: "12px" };

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: "20px",
};

const statCard: React.CSSProperties = { padding: "24px", boxSizing: "border-box" };
const statTitle: React.CSSProperties = { fontSize: "14px", color: "#6b7280" };
const statNumber: React.CSSProperties = { fontSize: "42px", fontWeight: "bold", color: "#4f46e5" };
const sectionTitle: React.CSSProperties = { fontSize: "20px", marginBottom: "16px" };

const tabs: React.CSSProperties = {
  display: "flex",
  backgroundColor: "#e5e7eb",
  padding: "4px",
  borderRadius: "20px",
  gap: "4px",
  marginBottom: "16px",
  width: "fit-content",
};

const tab: React.CSSProperties = { padding: "8px 16px", borderRadius: "20px", cursor: "pointer" };
const tabActive: React.CSSProperties = { ...tab, backgroundColor: "white", fontWeight: "bold" };

const placeholder: React.CSSProperties = {
  height: "200px",
  backgroundColor: "#f3f4f6",
  borderRadius: "10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#9ca3af",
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
