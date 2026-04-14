import React from "react";
import { colors, fonts, fontSizes, spacing, radii, shadows } from "../styles/theme";

export default function SubstitutePage() {
  return (
    <div style={{ 
      background: colors.pageBg, 
      minHeight: "100vh", 
      fontFamily: fonts.base 
    }}>
      
      {/* HEADER */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        padding: "20px 40px" 
      }}>
        <div>
          <h1 style={{ color: colors.textDark }}>
            Welcome, Substitute
          </h1>
          <p style={{ color: colors.textMid }}>
            Your Daycare Schedule
          </p>
        </div>

        <button style={{
          background: colors.white,
          border: `1px solid ${colors.border}`,
          borderRadius: radii.button,
          padding: "10px 16px",
          cursor: "pointer"
        }}>
          Logout
        </button>
      </div>

      {/* CARDS */}
      <div style={{
        display: "flex",
        gap: "20px",
        padding: "0 40px"
      }}>
        {["Upcoming Shifts", "This Week", "Completed"].map((title) => (
          <div key={title} style={{
            flex: 1,
            background: colors.cardBg,
            padding: "20px",
            borderRadius: radii.card,
            boxShadow: shadows.card
          }}>
            <h3>{title}</h3>
            <h2 style={{ color: colors.primary }}>0</h2>
          </div>
        ))}
      </div>

      {/* MAIN CARD */}
      <div style={{
        margin: "40px",
        background: colors.cardBg,
        borderRadius: radii.card,
        padding: spacing.cardPadding,
        boxShadow: shadows.card
      }}>
        
        {/* TABS */}
        <div style={{ marginBottom: "20px" }}>
          <button style={{
            marginRight: "10px",
            padding: "8px 14px",
            borderRadius: radii.button,
            border: "none",
            background: colors.primary,
            color: "white"
          }}>
            My Schedule
          </button>

          <button style={{
            padding: "8px 14px",
            borderRadius: radii.button,
            border: `1px solid ${colors.border}`,
            background: colors.white
          }}>
            Månedsseddel
          </button>
        </div>

        {/* CONTENT */}
        <h2>Upcoming Shifts</h2>

        <div style={{
          textAlign: "center",
          padding: "60px",
          color: colors.textMid
        }}>
          No upcoming shifts scheduled.
        </div>
      </div>
    </div>
  );
}