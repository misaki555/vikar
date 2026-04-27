import { useState } from "react";
import { colors, fonts, spacing, radii, shadows } from "../styles/theme";

export default function AbsenceRequestPage() {
  const [reason, setReason] = useState("Sick");
  const [firstAbsenceDate, setFirstAbsenceDate] = useState("");
  const [lastAbsenceDate, setLastAbsenceDate] = useState("");
  const [comment, setComment] = useState("");

  const buttonStyle = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: colors.white,
    border: `1px solid ${colors.border}`,
    borderRadius: radii.button,
    padding: "10px 16px",
    cursor: "pointer",
    boxShadow: shadows.card,
    fontWeight: 500,
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: radii.button,
    border: `1px solid ${colors.border}`,
    fontFamily: fonts.base,
    fontSize: "14px",
    boxSizing: "border-box" as const,
  };

  const labelStyle = {
    fontWeight: 500,
    color: colors.textDark,
    marginBottom: "6px",
  };

  const fieldStyle = {
    display: "flex",
    flexDirection: "column" as const,
    marginBottom: "18px",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    const response = await fetch("/api/absences/request", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        reason,
        firstAbsenceDate,
        lastAbsenceDate: lastAbsenceDate || null,
        comment,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      alert(error);
      return;
    }

    alert("Fraværsanmodning er sendt til supervisor");

    setReason("Sick");
    setFirstAbsenceDate("");
    setLastAbsenceDate("");
    setComment("");
  };

  return (
    <div
      style={{
        background: colors.primaryLight,
        width: "100vw",
        minHeight: "100vh",
        fontFamily: fonts.base,
        overflowX: "hidden",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 40px",
        }}
      >
        <div>
          <h1 style={{ color: colors.textDark }}>Meld fravær</h1>
          <p style={{ color: colors.textMid }}>
            Send en fraværsanmodning til supervisor
          </p>
        </div>

        <button style={buttonStyle} onClick={() => window.history.back()}>
          Tilbage
        </button>
      </div>

      {/* MAIN CARD */}
      <div
        style={{
          margin: "40px",
          background: colors.white,
          borderRadius: radii.card,
          padding: spacing.cardPadding,
          boxShadow: shadows.card,
          maxWidth: "700px",
        }}
      >
        <h2 style={{ color: colors.textDark, marginBottom: "24px" }}>
          Fraværsanmodning
        </h2>

        <form onSubmit={handleSubmit}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Årsag</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              style={inputStyle}
            >
              <option value="Sick">Syg</option>
              <option value="ChildSick">Barn syg</option>
              <option value="Vacation">Ferie</option>
              <option value="Personal">Fri / personlig årsag</option>
              <option value="Other">Andet</option>
            </select>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Fra dato</label>
            <input
              type="date"
              value={firstAbsenceDate}
              onChange={(e) => setFirstAbsenceDate(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Til dato</label>
            <input
              type="date"
              value={lastAbsenceDate}
              onChange={(e) => setLastAbsenceDate(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Kommentar</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Skriv evt. kommentar..."
              rows={5}
              style={{
                ...inputStyle,
                resize: "vertical",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
            <button type="submit" style={buttonStyle}>
              Send anmodning
            </button>

            <button
              type="button"
              style={buttonStyle}
              onClick={() => window.history.back()}
            >
              Annuller
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}