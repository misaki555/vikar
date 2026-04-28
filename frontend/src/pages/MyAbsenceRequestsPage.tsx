import { useEffect, useState } from "react";
import { colors, fonts, spacing, radii, shadows } from "../styles/theme";

interface MyAbsenceRequest {
  absenceId: number;
  reason: string;
  firstAbsenceDate: string;
  lastAbsenceDate: string;
  comment?: string;
  status: "Pending" | "Approved" | "Rejected";
  createdAt: string;
  reviewedAt?: string;
}

const statusLabel = {
  Pending: "Afventer",
  Approved: "Godkendt",
  Rejected: "Afvist",
};

const reasonLabel: Record<string, string> = {
  Sick: "Syg",
  ChildSick: "Barn syg",
  Vacation: "Ferie",
  Personal: "Fri / personlig årsag",
  Other: "Andet",
};

export default function MyAbsenceRequestsPage() {
  const [requests, setRequests] = useState<MyAbsenceRequest[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("/api/absences/my-requests", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then(setRequests);
  }, []);

  const handleDelete = async (id: number) => {
    const token = localStorage.getItem("token");

    const response = await fetch(`/api/absences/my-requests/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      const error = await response.text();
      alert(error);
      return;
    }

    setRequests((prev) => prev.filter((r) => r.absenceId !== id));
  };

  return (
    <div style={page}>
      <div style={header}>
        <div>
          <h1 style={{ color: colors.textDark }}>Mine fraværsanmodninger</h1>
          <p style={{ color: colors.textMid }}>
            Se status på dine sendte fraværsanmodninger
          </p>
        </div>

        <button style={buttonStyle} onClick={() => window.history.back()}>
          Tilbage
        </button>
      </div>

      <div style={card}>
        <h2 style={{ color: colors.textDark, marginBottom: "24px" }}>
          Statusoversigt
        </h2>

        {requests.length === 0 ? (
          <div style={emptyBox}>Du har ingen fraværsanmodninger endnu.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {requests.map((r) => (
              <div key={r.absenceId} style={requestCard}>
                <div>
                  <h3 style={{ margin: 0, color: colors.textDark }}>
                    {reasonLabel[r.reason] ?? r.reason}
                  </h3>

                  <p style={textLine}>
                    Fra: {r.firstAbsenceDate} · Til: {r.lastAbsenceDate}
                  </p>

                  {r.comment && (
                    <p style={commentText}>Kommentar: {r.comment}</p>
                  )}
                </div>

                <div style={actions}>
                  <span
                    style={{
                      ...statusBadge,
                      ...(r.status === "Approved"
                        ? approvedBadge
                        : r.status === "Rejected"
                        ? rejectedBadge
                        : pendingBadge),
                    }}
                  >
                    {statusLabel[r.status]}
                  </span>

                  {r.status !== "Pending" && (
                    <button
                      style={deleteButton}
                      onClick={() => handleDelete(r.absenceId)}
                    >
                      Slet
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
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

const card: React.CSSProperties = {
  margin: "40px",
  background: colors.white,
  borderRadius: radii.card,
  padding: spacing.cardPadding,
  boxShadow: shadows.card,
  maxWidth: "800px",
};

const requestCard: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "16px",
  border: `1px solid ${colors.border}`,
  borderRadius: radii.card,
  padding: "16px",
  background: "#f9fafb",
};

const textLine: React.CSSProperties = {
  margin: "8px 0 0",
  color: colors.textMid,
};

const commentText: React.CSSProperties = {
  margin: "8px 0 0",
  color: colors.textDark,
  fontSize: "14px",
};

const emptyBox: React.CSSProperties = {
  padding: "50px",
  borderRadius: radii.card,
  background: "#f3f4f6",
  textAlign: "center",
  color: colors.textMid,
};

const actions: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
};

const statusBadge: React.CSSProperties = {
  padding: "6px 12px",
  borderRadius: "999px",
  fontSize: "13px",
  fontWeight: 700,
  whiteSpace: "nowrap",
};

const pendingBadge: React.CSSProperties = {
  background: "#fef3c7",
  color: "#d97706",
};

const approvedBadge: React.CSSProperties = {
  background: "#dcfce7",
  color: "#16a34a",
};

const rejectedBadge: React.CSSProperties = {
  background: "#fee2e2",
  color: "#dc2626",
};

const deleteButton: React.CSSProperties = {
  border: "none",
  background: "#fee2e2",
  color: "#dc2626",
  borderRadius: radii.button,
  padding: "8px 12px",
  cursor: "pointer",
  fontWeight: 600,
};