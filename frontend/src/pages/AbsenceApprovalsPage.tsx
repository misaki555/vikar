import { useEffect, useState } from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import { colors, fonts } from "../styles/theme";

interface PendingAbsence {
  absenceId: number;
  staffId: number;
  staffName: string;
  reason: string;
  firstAbsenceDate: string;
  lastAbsenceDate?: string;
  comment?: string;
  status: string;
  createdAt: string;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("da-DK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AbsenceApprovalsPage() {
  const [requests, setRequests] = useState<PendingAbsence[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch("/api/absences/pending", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      setLoading(false);
      return;
    }

    const data = await response.json();
    setRequests(data);
    setLoading(false);
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleApprove = async (id: number) => {
    const token = localStorage.getItem("token");

    const response = await fetch(`/api/absences/${id}/approve`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      alert(await response.text());
      return;
    }

    await loadRequests();
  };

  const handleReject = async (id: number) => {
    const token = localStorage.getItem("token");

    const response = await fetch(`/api/absences/${id}/reject`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      alert(await response.text());
      return;
    }

    await loadRequests();
  };

  return (
    <div style={page}>
      <div style={layout}>
        <div style={header}>
          <div>
            <h1 style={title}>Fraværsgodkendelser</h1>
            <p style={subtitle}>Anmodninger der venter på supervisor</p>
          </div>

          <Button variant="secondary" onClick={() => window.location.href = "/absent-list"}>
            ← Tilbage
          </Button>
        </div>

        <Card>
          <h2 style={sectionTitle}>Afventende anmodninger</h2>

          {loading ? (
            <div style={placeholder}>Henter anmodninger…</div>
          ) : requests.length === 0 ? (
            <div style={placeholder}>Ingen fraværsanmodninger venter.</div>
          ) : (
            <div style={list}>
              {requests.map((r) => (
                <div key={r.absenceId} style={requestCard}>
                  <div>
                    <h3 style={requestTitle}>{r.staffName}</h3>
                    <p style={requestMeta}>
                      {r.reason} · {formatDate(r.firstAbsenceDate)}
                      {r.lastAbsenceDate ? ` - ${formatDate(r.lastAbsenceDate)}` : ""}
                    </p>
                    <p style={comment}>{r.comment || "Ingen kommentar"}</p>
                  </div>

                  <div style={actions}>
                    <Button variant="primary" onClick={() => handleApprove(r.absenceId)}>
                      Godkend
                    </Button>
                    <Button variant="secondary" onClick={() => handleReject(r.absenceId)}>
                      Afvis
                    </Button>
                  </div>
                </div>
              ))}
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
  backgroundColor: colors.pageBg,
  fontFamily: fonts.base,
};

const layout: React.CSSProperties = {
  maxWidth: "1200px",
  margin: "0 auto",
  padding: "40px 24px",
};

const header: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "24px",
};

const title: React.CSSProperties = {
  fontSize: "32px",
  margin: 0,
};

const subtitle: React.CSSProperties = {
  color: "#6b7280",
  marginTop: "6px",
};

const sectionTitle: React.CSSProperties = {
  fontSize: "20px",
  marginBottom: "16px",
};

const placeholder: React.CSSProperties = {
  height: "180px",
  backgroundColor: "#f3f4f6",
  borderRadius: "10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#9ca3af",
};

const list: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "14px",
};

const requestCard: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "18px",
  borderRadius: "12px",
  border: "1px solid #e5e7eb",
  backgroundColor: "#f9fafb",
};

const requestTitle: React.CSSProperties = {
  margin: 0,
  fontSize: "18px",
};

const requestMeta: React.CSSProperties = {
  color: "#6b7280",
  margin: "6px 0",
};

const comment: React.CSSProperties = {
  color: "#374151",
  margin: 0,
};

const actions: React.CSSProperties = {
  display: "flex",
  gap: "10px",
};