
import { useEffect, useState } from "react";
import { colors, fonts, spacing, radii, shadows } from "../styles/theme";

export default function SubtitutePage() {
  const [absenceNotification, setAbsenceNotification] = useState<string | null>(null);
  const [absenceNotificationType, setAbsenceNotificationType] =
    useState<"approved" | "rejected" | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("/api/absences/my-requests", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const reviewedRequest = data.find(
          (r: any) => r.status === "Approved" || r.status === "Rejected"
        );

        if (!reviewedRequest) return;

        const dismissedKey = `absence-notification-dismissed-${reviewedRequest.absenceId}`;

        if (localStorage.getItem(dismissedKey) === "true") {
          return;
        }

        if (reviewedRequest.status === "Approved") {
          setAbsenceNotification("Din fraværsanmodning er godkendt!");
          setAbsenceNotificationType("approved");
        }

        if (reviewedRequest.status === "Rejected") {
          setAbsenceNotification(
            "Din fraværsanmodning blev afvist, kontakt supervisor for detaljer!"
          );
          setAbsenceNotificationType("rejected");
        }

        localStorage.setItem(
          "currentAbsenceNotificationId",
          reviewedRequest.absenceId.toString()
        );
      })
      .catch(() => {
        setAbsenceNotification(null);
        setAbsenceNotificationType(null);
      });
  }, []);

  const handleCloseNotification = () => {
    const id = localStorage.getItem("currentAbsenceNotificationId");

    if (id) {
      localStorage.setItem(`absence-notification-dismissed-${id}`, "true");
    }

    setAbsenceNotification(null);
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
      {absenceNotification && (
        <div
          style={{
            ...notificationBanner,
            ...(absenceNotificationType === "approved"
              ? approvedNotification
              : rejectedNotification),
          }}
        >
          <span>{absenceNotification}</span>

          <button
  onClick={() => {
    const id = localStorage.getItem("currentAbsenceNotificationId");

    if (id) {
      localStorage.setItem(`absence-notification-dismissed-${id}`, "true");
    }

    setAbsenceNotification(null);
    setAbsenceNotificationType(null);
  }}
  style={closeButton}
>
  ×
</button>
        </div>
      )}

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
          <h1 style={{ color: colors.textDark }}>Welcome, Substitute</h1>
          <p style={{ color: colors.textMid }}>Your Daycare Schedule</p>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <button
            onClick={() => (window.location.href = "/absence-request")}
            style={buttonStyle}
          >
            Meld fravær
          </button>

          <button
            onClick={() => (window.location.href = "/my-requests")}
            style={buttonStyle}
          >
            Fraværanmodning status
          </button>

          <button onClick={() => (window.location.href = "/")} style={buttonStyle}>
            Logout
          </button>
        </div>
      </div>

      {/* CARDS */}
      <div
        style={{
          display: "flex",
          gap: "20px",
          padding: "0 40px",
        }}
      >
        {["Upcoming Shifts", "This Week", "Completed"].map((title) => (
          <div
            key={title}
            style={{
              flex: 1,
              background: colors.white,
              padding: "20px",
              borderRadius: radii.card,
              boxShadow: shadows.card,
            }}
          >
            <h3>{title}</h3>
            <h2 style={{ color: colors.primary }}>0</h2>
          </div>
        ))}
      </div>

      {/* MAIN CARD */}
      <div
        style={{
          margin: "40px",
          background: colors.white,
          borderRadius: radii.card,
          padding: spacing.cardPadding,
          boxShadow: shadows.card,
        }}
      >
        {/* TABS */}
        <div style={{ marginBottom: "20px" }}>
          <button
            style={{
              marginRight: "10px",
              padding: "8px 14px",
              borderRadius: radii.button,
              border: "none",
              background: colors.primary,
              color: "white",
            }}
          >
            My Schedule
          </button>

          <button
            style={{
              padding: "8px 14px",
              borderRadius: radii.button,
              border: `1px solid ${colors.border}`,
              background: colors.white,
            }}
          >
            Månedsseddel
          </button>
        </div>

        {/* CONTENT */}
        <h2>Upcoming Shifts</h2>

        <div
          style={{
            textAlign: "center",
            padding: "60px",
            color: colors.textMid,
          }}
        >
          No upcoming shifts scheduled.
        </div>
      </div>
    </div>
  );
}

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

const notificationBanner: React.CSSProperties = {
  margin: "20px 40px 0",
  padding: "14px 18px",
  borderRadius: "12px",
  boxShadow: shadows.card,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  fontWeight: 600,
};

const approvedNotification: React.CSSProperties = {
  background: "#dcfce7",
  color: "#166534",
  border: "1px solid #86efac",
};

const rejectedNotification: React.CSSProperties = {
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