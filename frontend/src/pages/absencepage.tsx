import React, { useEffect, useState } from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import { colors, fonts} from "../styles/theme";

// --- Types ---
const AbsenceReason = {
    Sick: 0,
    ChildSick: 1,
    Vacation: 2,
    Personal: 3,
    Other: 4,
} as const;

type AbsenceReason = typeof AbsenceReason[keyof typeof AbsenceReason];

interface Staff {
    staffId: number;
    firstName: string;
    lastName: string;
}

interface Absence {
    absenceId: number;
    staffId: number;
    receivedBy: number;
    reason: AbsenceReason;
    firstAbsenceDate: string;
    lastAbsenceDate?: string;
    comment?: string;
    staff: Staff;
    receivedByStaff: Staff;
}

// --- Helpers ---
const reasonLabels: Record<AbsenceReason, string> = {
    [AbsenceReason.Sick]: "Syg",
    [AbsenceReason.ChildSick]: "Barns første sygedag",
    [AbsenceReason.Vacation]: "Ferie",
    [AbsenceReason.Personal]: "Personlig",
    [AbsenceReason.Other]: "Andet",
};

const reasonColors: Record<AbsenceReason, { bg: string; color: string }> = {
    [AbsenceReason.Sick]: { bg: "#fee2e2", color: "#dc2626" },
    [AbsenceReason.ChildSick]: { bg: "#ffedd5", color: "#ea580c" },
    [AbsenceReason.Vacation]: { bg: "#dbeafe", color: "#2563eb" },
    [AbsenceReason.Personal]: { bg: "#ede9fe", color: "#7c3aed" },
    [AbsenceReason.Other]: { bg: "#f3f4f6", color: "#6b7280" },
};

function formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString("da-DK", { day: "2-digit", month: "short", year: "numeric" });
}

function isOngoingToday(absence: Absence): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(absence.firstAbsenceDate);
    if (!absence.lastAbsenceDate) return start <= today;
    const end = new Date(absence.lastAbsenceDate);
    return start <= today && end >= today;
}

function getDuration(absence: Absence): string {
    if (!absence.lastAbsenceDate) return "";
    const start = new Date(absence.firstAbsenceDate);
    const end = new Date(absence.lastAbsenceDate);
    const days = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
    return `${days} dag${days !== 1 ? "e" : ""}`;
}

type FilterType = AbsenceReason | "all";

export default function AbsencePage() {
    const [absences, setAbsences] = useState<Absence[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterReason, setFilterReason] = useState<FilterType>("all");
    const [search, setSearch] = useState("");
    const [pendingAbsenceCount, setPendingAbsenceCount] = useState(0);

    useEffect(() => {
        const token = localStorage.getItem("token");
        fetch("/api/absences", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((r) => r.json())
            .then((data) => {
                setAbsences(data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
        
        fetch("/api/absences/pending", {
            headers: { Authorization: `Bearer ${token}`},
        })
            .then((r) => (r.ok ? r.json() : []))
            .then((data) => setPendingAbsenceCount(data.length))
            .catch(() => setPendingAbsenceCount(0));
    }, []);

    const filtered = absences.filter((a) => {
        const matchReason = filterReason === "all" || a.reason === filterReason;
        const name = `${a.staff.firstName} ${a.staff.lastName}`.toLowerCase();
        const matchSearch = name.includes(search.toLowerCase());
        return matchReason && matchSearch;
    });

    const todayCount = absences.filter(isOngoingToday).length;
    const sickCount = absences.filter((a) => a.reason === AbsenceReason.Sick).length;

    return (
        <div style={page}>
            <div style={layout}>

                {/* HEADER */}
                <div style={header}>
                    <div>
                        <h1 style={title}>Fraværsliste</h1>
                        <p style={subtitle}>Oversigt over fraværende pædagoger</p>
                    </div>
                    <div style={headerActions}>
                        <Button variant="secondary" onClick={() => window.location.href = "/absence-approvals"}>
                            <span style={{ position: "relative", display: "inline-block"}}>
                                Godkendelser

                                {pendingAbsenceCount > 0 && (
                                    <span style={badge}>
                                        {pendingAbsenceCount}
                                        </span>
                                )}
                            </span>
                            
                        </Button>
                        <Button variant="primary">+ Registrér fravær</Button>
                        <Button variant="secondary" onClick={() => window.location.href = "/home"}>
                            ← Tilbage
                        </Button>
                    </div>
                </div>

                {/* STATS */}
                <div style={grid}>
                    <Card style={statCard}>
                        <p style={statTitle}>Fraværende i dag</p>
                        <p style={statNumber}>{todayCount}</p>
                    </Card>
                    <Card style={statCard}>
                        <p style={statTitle}>Aktive registreringer</p>
                        <p style={statNumber}>{absences.length}</p>
                        <p style={smallText}>Alle registrerede fravær</p>
                    </Card>
                    <Card style={statCard}>
                        <p style={statTitle}>Sygemeldinger</p>
                        <p style={statNumber}>{sickCount}</p>
                    </Card>
                </div>

                {/* TABLE CARD */}
                <Card>
                    <h2 style={sectionTitle}>Registrerede fravær</h2>

                    {/* Search + Filters */}
                    <div style={controlsRow}>
                        <input
                            style={searchInput}
                            type="text"
                            placeholder="Søg på navn…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <div style={tabs}>
                            <div
                                style={filterReason === "all" ? tabActive : tab}
                                onClick={() => setFilterReason("all")}
                            >
                                Alle
                            </div>
                            {(
                                Object.values(AbsenceReason).filter(
                                    (v) => typeof v === "number"
                                ) as AbsenceReason[]
                            ).map((r) => (
                                <div
                                    key={r}
                                    style={filterReason === r ? tabActive : tab}
                                    onClick={() => setFilterReason(r)}
                                >
                                    {reasonLabels[r]}
                                </div>
                            ))}
                        </div>
                    </div>

                    <p style={countText}>{filtered.length} poster vist</p>

                    {/* Table */}
                    {loading ? (
                        <div style={placeholder}>Henter fraværsdata…</div>
                    ) : filtered.length === 0 ? (
                        <div style={placeholder}>Ingen fravær matcher din søgning.</div>
                    ) : (
                        <div style={tableWrap}>
                            <table style={table}>
                                <thead>
                                    <tr style={theadRow}>
                                        <th style={th}>Pædagog</th>
                                        <th style={th}>Årsag</th>
                                        <th style={th}>Første fraværsdag</th>
                                        <th style={th}>Sidste fraværsdag</th>
                                        <th style={th}>Kommentar</th>
                                        <th style={th}>Modtaget af</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((a, i) => {
                                        const ongoing = isOngoingToday(a);
                                        const rc = reasonColors[a.reason];
                                        return (
                                            <tr
                                                key={a.absenceId}
                                                style={{
                                                    ...tbodyRow,
                                                    backgroundColor: i % 2 === 0 ? "#fff" : "#f9fafb",
                                                }}
                                                onMouseEnter={(e) =>
                                                    (e.currentTarget.style.backgroundColor = "#eff6ff")
                                                }
                                                onMouseLeave={(e) =>
                                                (e.currentTarget.style.backgroundColor =
                                                    i % 2 === 0 ? "#fff" : "#f9fafb")
                                                }
                                            >
                                                <td style={td}>
                                                    <div style={staffName}>
                                                        {ongoing && <span style={dot} />}
                                                        {a.staff.firstName} {a.staff.lastName}
                                                    </div>
                                                    <div style={staffId}>ID #{a.staffId}</div>
                                                </td>
                                                <td style={td}>
                                                    <span
                                                        style={{
                                                            ...reasonTag,
                                                            backgroundColor: rc.bg,
                                                            color: rc.color,
                                                        }}
                                                    >
                                                        {reasonLabels[a.reason]}
                                                    </span>
                                                </td>
                                                <td style={td}>{formatDate(a.firstAbsenceDate)}</td>
                                                <td style={td}>
                                                    {a.lastAbsenceDate ? (
                                                        <>
                                                            {formatDate(a.lastAbsenceDate)}
                                                            <div style={durationText}>{getDuration(a)}</div>
                                                        </>
                                                    ) : (
                                                        <span style={unknownText}>Ukendt</span>
                                                    )}
                                                </td>
                                                <td style={td}>
                                                    {a.comment ? (
                                                        <span style={commentText}>{a.comment}</span>
                                                    ) : (
                                                        <span style={noComment}>—</span>
                                                    )}
                                                </td>
                                                <td style={td}>
                                                    {a.receivedByStaff.firstName}{" "}
                                                    {a.receivedByStaff.lastName}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}

// --- Styles (matcher homepage.tsx præcist) ---

const page: React.CSSProperties = {
    width: "100%",
    minHeight: "100vh",
    backgroundColor: colors.pageBg,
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

const smallText: React.CSSProperties = {
    fontSize: "12px",
    color: "#6b7280",
};

const sectionTitle: React.CSSProperties = {
    fontSize: "20px",
    marginBottom: "16px",
};

const controlsRow: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
    gap: "12px",
    flexWrap: "wrap",
};

const searchInput: React.CSSProperties = {
    padding: "8px 14px",
    borderRadius: "20px",
    border: "1px solid #e5e7eb",
    fontSize: "14px",
    fontFamily: fonts.base,
    outline: "none",
    minWidth: "200px",
    backgroundColor: "#f3f4f6",
};

const tabs: React.CSSProperties = {
    display: "flex",
    backgroundColor: "#e5e7eb",
    padding: "4px",
    borderRadius: "20px",
    gap: "4px",
    flexWrap: "wrap",
};

const tab: React.CSSProperties = {
    padding: "8px 16px",
    borderRadius: "20px",
    cursor: "pointer",
    fontSize: "14px",
};

const tabActive: React.CSSProperties = {
    ...tab,
    backgroundColor: "white",
    fontWeight: "bold",
};

const countText: React.CSSProperties = {
    fontSize: "12px",
    color: "#6b7280",
    marginBottom: "12px",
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

const tableWrap: React.CSSProperties = {
    overflowX: "auto",
    borderRadius: "10px",
    border: "1px solid #e5e7eb",
};

const table: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "14px",
};

const theadRow: React.CSSProperties = {
    backgroundColor: "#f3f4f6",
};

const th: React.CSSProperties = {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: "12px",
    fontWeight: 600,
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    borderBottom: "1px solid #e5e7eb",
};

const tbodyRow: React.CSSProperties = {
    transition: "background-color 0.15s",
};

const td: React.CSSProperties = {
    padding: "12px 16px",
    borderBottom: "1px solid #f3f4f6",
    verticalAlign: "middle",
};

const staffName: React.CSSProperties = {
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: "6px",
};

const staffId: React.CSSProperties = {
    fontSize: "12px",
    color: "#9ca3af",
    marginTop: "2px",
};

const dot: React.CSSProperties = {
    display: "inline-block",
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#dc2626",
    flexShrink: 0,
};

const reasonTag: React.CSSProperties = {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 600,
};

const durationText: React.CSSProperties = {
    fontSize: "12px",
    color: "#9ca3af",
    marginTop: "2px",
};

const unknownText: React.CSSProperties = {
    color: "#9ca3af",
    fontSize: "13px",
};

const commentText: React.CSSProperties = {
    color: "#374151",
    fontSize: "13px",
};

const noComment: React.CSSProperties = {
    color: "#d1d5db",
};
const badge: React.CSSProperties = {
    position: "absolute",
    top: "-12px",
    right: "-18px",
    minWidth: "18px",
    height: "18px",
    padding: "0 5px",
    borderRadius: "999px",
    backgroundColor: "#ef4444",
    color: "white",
    fontSize: "11px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
};
