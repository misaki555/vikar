import React from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import { colors, fonts, fontSizes } from "../styles/theme";

export default function HomePage() {
  return (
    <div style={page}>
      <div style={layout}>
        {/* Header */}
        <div style={header}>
          <h1 style={logo}>En Hjælpende Hånd</h1>
          <Button variant="secondary" onClick={() => alert("Log ud")}>
            Log ud
          </Button>
        </div>

        {/* Welcome banner */}
        <Card>
          <h2 style={welcomeTitle}>Velkommen tilbage 👋</h2>
          <p style={welcomeSub}>Her er et overblik over dine aktive vikariater.</p>
        </Card>

        {/* Dummy stat cards */}
        <div style={grid}>
          <Card style={statCard}>
            <p style={statNumber}>3</p>
            <p style={statLabel}>Aktive vikariater</p>
          </Card>
          <Card style={statCard}>
            <p style={statNumber}>12</p>
            <p style={statLabel}>Ansøgninger</p>
          </Card>
          <Card style={statCard}>
            <p style={statNumber}>5</p>
            <p style={statLabel}>Nye beskeder</p>
          </Card>
        </div>

        {/* Dummy action buttons */}
        <div style={actions}>
          <Button variant="primary" onClick={() => alert("Opret vikariat")}>
            + Opret vikariat
          </Button>
          <Button variant="secondary" onClick={() => alert("Se alle vikariater")}>
            Se alle vikariater
          </Button>
        </div>
      </div>
    </div>
  );
}

const page: React.CSSProperties = {
  width: "100vw",
  minHeight: "100vh",
  backgroundColor: colors.pageBg,
  fontFamily: fonts.base,
};

const layout: React.CSSProperties = {
  maxWidth: "900px",
  margin: "0 auto",
  padding: "40px 24px",
  display: "flex",
  flexDirection: "column",
  gap: "24px",
};

const header: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const logo: React.CSSProperties = {
  fontSize: "24px",
  color: colors.textDark,
  margin: 0,
};

const welcomeTitle: React.CSSProperties = {
  fontSize: fontSizes.subtitle,
  color: colors.textDark,
  margin: "0 0 8px",
};

const welcomeSub: React.CSSProperties = {
  fontSize: fontSizes.body,
  color: colors.textMid,
  margin: 0,
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: "16px",
};

const statCard: React.CSSProperties = {
  padding: "24px",
};

const statNumber: React.CSSProperties = {
  fontSize: "42px",
  color: colors.primary,
  margin: "0 0 4px",
  fontWeight: "bold",
};

const statLabel: React.CSSProperties = {
  fontSize: fontSizes.body,
  color: colors.textMid,
  margin: 0,
};

const actions: React.CSSProperties = {
  display: "flex",
  gap: "12px",
};
