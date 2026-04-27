import { colors, fonts, spacing, radii, shadows } from "../styles/theme";

export default function StaffPage() {
  return (
    <div style={{ 
      background: colors.primaryLight, 
      width: "100vw",
      minHeight: "100vh", 
      fontFamily: fonts.base,
      overflowX: "hidden",
    }}>
      
      {/* HEADER */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center",
        padding: "20px 40px" 
      }}>
        <div>
          <h1 style={{ color: colors.textDark }}>
            Welcome, Staff
          </h1>
          <p style={{ color: colors.textMid }}>
            Your Daycare Schedule
          </p>
        </div>
    <button
      onClick={() => window.location.href = "/absence-request"}
      style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      background: colors.white,
      border: `1px solid ${colors.border}`,
      borderRadius: radii.button,
      padding: "10px 16px",
      cursor: "pointer",
      boxShadow: shadows.card,
      fontWeight: 500
    }}
  >
    Meld fravær
  </button>

        <button 
        onClick={() => window.location.href = "/"}
        style={{
            
          display: "flex",
          alignItems: "center",
          gap: "8px",

          background: colors.white,
          border: `1px solid ${colors.border}`,
          borderRadius: radii.button,
          padding: "10px 16px",
          cursor: "pointer",

          boxShadow: shadows.card,
          fontWeight: 500
        }}>
          <span style={{ fontSize: "15px" }}></span>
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
            background: colors.white,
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
        background: colors.white,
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
