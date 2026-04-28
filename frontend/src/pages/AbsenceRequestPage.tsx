import { useState } from "react";
import { colors, fonts, spacing, radii, shadows } from "../styles/theme";

export default function AbsenceRequestPage() {
  const [reason, setReason] = useState("Sick");
  const [firstAbsenceDate, setFirstAbsenceDate] = useState("");
  const [lastAbsenceDate, setLastAbsenceDate] = useState("");
  const [comment, setComment] = useState("");

  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setMessage(null);
    setMessageType(null);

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
      setMessage(error || "Der opstod en fejl. Prøv igen.");
      setMessageType("error");
      return;
    }

    setMessage("Din fraværsanmodning er sendt til supervisor.");
    setMessageType("success");

    setReason("Sick");
    setFirstAbsenceDate("");
    setLastAbsenceDate("");
    setComment("");
  };

  return (
    <div style={page}>
      <div style={header}>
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

      <div style={card}>
        <h2 style={{ color: colors.textDark, marginBottom: "24px" }}>
          Fraværsanmodning
        </h2>

        {message && (
          <div
            style={{
              ...messageBox,
              ...(messageType === "success" ? successBox : errorBox),
            }}
          >
            <span>{message}</span>

            <button
              type="button"
              onClick={() => setMessage(null)}
              style={closeButton}
            >
              ×
            </button>
          </div>
        )}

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

const page: React.CSSProperties = {
  background: colors.primaryLight,
  width: "100vw",
  minHeight: "100vh",
  fontFamily: fonts.base,
  overflowX: "hidden",
};

const header: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "20px 40px",
};

const card: React.CSSProperties = {
  margin: "40px",
  background: colors.white,
  borderRadius: radii.card,
  padding: spacing.cardPadding,
  boxShadow: shadows.card,
  maxWidth: "700px",
};

const buttonStyle: React.CSSProperties = {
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

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: radii.button,
  border: `1px solid ${colors.border}`,
  fontFamily: fonts.base,
  fontSize: "14px",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  fontWeight: 500,
  color: colors.textDark,
  marginBottom: "6px",
};

const fieldStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  marginBottom: "18px",
};

const messageBox: React.CSSProperties = {
  marginBottom: "20px",
  padding: "14px 18px",
  borderRadius: radii.card,
  boxShadow: shadows.card,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  fontWeight: 600,
};

const successBox: React.CSSProperties = {
  background: "#dcfce7",
  color: "#166534",
  border: "1px solid #86efac",
};

const errorBox: React.CSSProperties = {
  background: "#fee2e2",
  color: "#991b1b",
  border: "1px solid #fca5a5",
};

const closeButton: React.CSSProperties = {
  border: "none",
  background: "transparent",
  fontSize: "22px",
  cursor: "pointer",
  color: "inherit",
  fontWeight: 700,
};