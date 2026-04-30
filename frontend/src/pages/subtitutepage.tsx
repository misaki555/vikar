
import { useEffect, useState } from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import { fonts } from "../styles/theme";

interface MyShift {
  shiftId: number;
  date: string;
  start: string;
  end: string;
  status: string;
  shiftType: string;
  houseId: number;
  houseName: string;
  isOwner: boolean;
  isAssignedSubstitute: boolean;
  assignmentStatus?: string;
}

type TabType = "schedule" | "timesheets";

export default function SubtitutePage() {
  const [absenceNotification, setAbsenceNotification] = useState<string | null>(null);
  const [absenceNotificationType, setAbsenceNotificationType] =
    useState<"approved" | "rejected" | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [weekStart] = useState("2026-04-27");
  const [shifts, setShifts] = useState<MyShift[]>([]);
  const [shiftsLoading, setShiftsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("schedule");

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("/api/users/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setDisplayName(data.displayName);
      });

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

        if (localStorage.getItem(dismissedKey) === "true") return;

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
      });

    fetch(`/api/schedule/my-schedule?weekStart=${weekStart}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setShifts(data?.shifts ?? []);
        setShiftsLoading(false);
      })
      .catch(() => {
        setShifts([]);
        setShiftsLoading(false);
      });
  }, [weekStart]);

  return (
    <div style={page}>
      <div style={layout}>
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

        <div style={header}>
          <div>
            <h1 style={title}>
              Welcome{displayName ? `, ${displayName}` : ""}
            </h1>
            <p style={subtitle}>Your Daycare Schedule</p>
          </div>

          <div style={headerActions}>
            <Button variant="secondary" onClick={() => (window.location.href = "/absence-request")}>
              Meld fravær
            </Button>

            <Button variant="secondary" onClick={() => (window.location.href = "/my-requests")}>
              Fraværanmodning status
            </Button>

            <Button variant="secondary" onClick={() => (window.location.href = "/")}>
              Logout
            </Button>
          </div>
        </div>

        <div style={grid}>
          <Card style={statCard}>
            <p style={statTitle}>Upcoming Shifts</p>
            <p style={statNumber}>{shifts.length}</p>
          </Card>

          <Card style={statCard}>
            <p style={statTitle}>This Week</p>
            <p style={statNumber}>{shifts.length}</p>
          </Card>

          <Card style={statCard}>
            <p style={statTitle}>Completed</p>
            <p style={statNumber}>0</p>
          </Card>
        </div>

        <Card>
          <h2 style={sectionTitle}>My Schedule</h2>

          <div style={tabsWrapper}>
            <div style={tabs}>
              <div
                style={activeTab === "schedule" ? tabActive : tab}
                onClick={() => setActiveTab("schedule")}
              >
                Skema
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

          {activeTab === "schedule" && (
            <>
              {shiftsLoading ? (
                <div style={placeholder}>Henter vagter...</div>
              ) : shifts.length === 0 ? (
                <div style={placeholder}>No upcoming shifts scheduled.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {shifts.map((shift) => (
                    <div key={shift.shiftId} style={shiftCard}>
                      <div>
                        <h3 style={{ margin: 0 }}>{shift.houseName}</h3>
                        <p style={shiftText}>
                          {shift.date} · {shift.start} - {shift.end}
                        </p>
                        <p style={shiftSmallText}>
                          {shift.isAssignedSubstitute ? "Tildelt som vikar" : "Egen vagt"}
                        </p>
                      </div>

                      <span style={shiftBadge}>
                        {shift.assignmentStatus ?? shift.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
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
  width: "100%",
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

const sectionTitle: React.CSSProperties = {
  fontSize: "20px",
  marginBottom: "16px",
  textAlign: "center",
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

const placeholder: React.CSSProperties = {
  height: "200px",
  backgroundColor: "#f3f4f6",
  borderRadius: "10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#9ca3af",
};

const shiftCard: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "16px",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "16px",
  background: "#f9fafb",
};

const shiftText: React.CSSProperties = {
  margin: "6px 0 0",
  color: "#6b7280",
};

const shiftSmallText: React.CSSProperties = {
  margin: "6px 0 0",
  color: "#6b7280",
  fontSize: "13px",
};

const shiftBadge: React.CSSProperties = {
  padding: "6px 12px",
  borderRadius: "999px",
  background: "#dbeafe",
  color: "#2563eb",
  fontSize: "13px",
  fontWeight: 700,
};

const notificationBanner: React.CSSProperties = {
  padding: "14px 18px",
  borderRadius: "12px",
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