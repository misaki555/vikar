import React, { useEffect, useState } from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import { fonts } from "../styles/theme";
import { useNavigate } from "react-router-dom";

type TabType = "schedule" | "subs" | "absences" | "staff" | "timesheets";

export default function HomePage() {
  const navigate = useNavigate();
  const [houses] = useState(14);
  const [staff] = useState(46);
  const [subs] = useState(6);

  const [activeTab, setActiveTab] = useState<TabType>("schedule");

  useEffect(() => {
    // 🔴 HER SKAL API KALDES SENERE
    // fetch("/api/dashboard")
  }, []);

  return (
    <div style={page}>
      <div style={layout}>

        {/* HEADER */}
        <div style={header}>
          <div>
            <h1 style={title}>Daycare Schedule Manager</h1>
            <p style={subtitle}>
              Manage substitute schedules across all houses
            </p>
          </div>

          <div style={headerActions}>
            <Button variant="primary">✨ Auto-Fill Week</Button>

            <Button
              variant="secondary"
              onClick={() => navigate("/absent-list")}
            >
              Absences
            </Button>

            <Button variant="secondary">Logout</Button>
          </div>
        </div>

        {/* STATS */}
        <div style={grid}>
          <Card style={statCard}>
            <p style={statTitle}>Houses</p>
            <p style={statNumber}>{houses}</p>
          </Card>

          <Card style={statCard}>
            <p style={statTitle}>Full-Time Staff</p>
            <p style={statNumber}>{staff}</p>
            <p style={smallText}>Click to view by house</p>
          </Card>

          <Card style={statCard}>
            <p style={statTitle}>Available Substitutes</p>
            <p style={statNumber}>{subs}</p>
          </Card>
        </div>

        {/* MANAGEMENT */}
        <Card>
          <h2 style={sectionTitle}>Management</h2>

          {/* Tabs + Today */}
          <div style={tabsWrapper}>
            <div style={tabs}>
              <div
                style={activeTab === "schedule" ? tabActive : tab}
                onClick={() => setActiveTab("schedule")}
              >
                Skema
              </div>

              <div
                style={activeTab === "subs" ? tabActive : tab}
                onClick={() => setActiveTab("subs")}
              >
                Vikarer
              </div>

              <div
                style={activeTab === "absences" ? tabActive : tab}
                onClick={() => setActiveTab("absences")}
              >
                Fraværsliste
              </div>

              <div
                style={activeTab === "staff" ? tabActive : tab}
                onClick={() => setActiveTab("staff")}
              >
                Personalehåndtering
              </div>

              <div
                style={activeTab === "timesheets" ? tabActive : tab}
                onClick={() => setActiveTab("timesheets")}
              >
                Månedssedler
              </div>
            </div>

            <Button variant="secondary">📅 Today</Button>
          </div>

          {/* TAB CONTENT */}
          {activeTab === "schedule" && (
            <>
              {/* Legend */}
              <div style={legend}>
                <div style={legendItem}>
                  <div style={{ ...legendBox, borderColor: "green", background: "#dcfce7" }} />
                  Permanent
                </div>

                <div style={legendItem}>
                  <div style={{ ...legendBox, borderColor: "blue", background: "#dbeafe" }} />
                  Substitute
                </div>

                <div style={legendItem}>
                  <div style={{ ...legendBox, borderColor: "red", background: "#fee2e2" }} />
                  Empty
                </div>
              </div>

              {/* Week navigation */}
              <div style={weekNavBox}>
                <Button variant="secondary">← Previous Week</Button>
                <p style={weekText}>March 23 - March 27, 2026</p>
                <Button variant="secondary">Next Week →</Button>
              </div>

              {/* Placeholder */}
              <div style={placeholder}>
                Schedule grid kommer her senere
              </div>
            </>
          )}

          {activeTab === "subs" && (
            <div style={placeholder}>Vikar oversigt</div>
          )}

          {activeTab === "absences" && (
            <div style={placeholder}>Fraværsliste</div>
          )}

          {activeTab === "staff" && (
            <div style={placeholder}>Personalehåndtering</div>
          )}

          {activeTab === "timesheets" && (
            <div style={placeholder}>Månedssedler</div>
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
  overflowX: "hidden", 
};

const layout: React.CSSProperties = {
  width: "100%",
  maxWidth: "1400px", // lidt bredere dashboard
  margin: "0 auto",
  padding: "40px 24px",
  display: "flex",
  flexDirection: "column",
  gap: "24px",
  boxSizing: "border-box", // 🔥 vigtigt
};

const header: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const title: React.CSSProperties = {
  fontSize: "32px",
  margin: 0,
};

const subtitle: React.CSSProperties = {
  color: "#6b7280",
  marginTop: "6px",
};

const headerActions: React.CSSProperties = {
  display: "flex",
  gap: "12px",
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: "20px",
  width: "100%", // 🔥 vigtigt
};

const statCard: React.CSSProperties = {
  padding: "24px",
  width: "100%",
  boxSizing: "border-box",
};

const statTitle: React.CSSProperties = {
  fontSize: "14px",
  color: "#6b7280",
};

const statNumber: React.CSSProperties = {
  fontSize: "42px",
  fontWeight: "bold",
  color: "#4f46e5",
  margin: "6px 0",
};

const smallText: React.CSSProperties = {
  fontSize: "12px",
  color: "#6b7280",
};

const sectionTitle: React.CSSProperties = {
  fontSize: "20px",
  marginBottom: "16px",
};

const tabsWrapper: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "16px",
};

const tabs: React.CSSProperties = {
  display: "flex",
  backgroundColor: "#e5e7eb",
  padding: "4px",
  borderRadius: "20px",
  gap: "4px",
};

const tab: React.CSSProperties = {
  padding: "8px 16px",
  borderRadius: "20px",
  cursor: "pointer",
};

const tabActive: React.CSSProperties = {
  ...tab,
  backgroundColor: "white",
  fontWeight: "bold",
};

const legend: React.CSSProperties = {
  display: "flex",
  gap: "20px",
  marginBottom: "16px",
};

const legendItem: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
};

const legendBox: React.CSSProperties = {
  width: "18px",
  height: "18px",
  borderRadius: "6px",
  border: "2px solid",
};

const weekNavBox: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  backgroundColor: "#f3f4f6",
  padding: "16px",
  borderRadius: "12px",
  marginBottom: "16px",
};

const weekText: React.CSSProperties = {
  fontWeight: "bold",
};

const placeholder: React.CSSProperties = {
  height: "200px",
  backgroundColor: "#f3f4f6",
  borderRadius: "10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#9ca3af",
};
