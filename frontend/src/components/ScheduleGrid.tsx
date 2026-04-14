import React, { useEffect, useState } from "react";
import { colors, fonts, fontSizes } from "../styles/theme";
import type { WeekSchedule, HouseSchedule, StaffRow, ShiftSlot } from "../types/schedule";

// ─── Dummy data — replace with API response ───────────────────────────────────
const DUMMY_WEEK: WeekSchedule = {
  weekStart: "2026-04-13",
  weekLabel: "April 13 - April 17, 2026",
  houses: [
    {
      id: "1",
      name: "Sunshine",
      hours: "07:00 - 17:00 (Tidlig fri: 15:00)",
      staffCount: 3,
      childrenCount: 11,
      isFullyStaffed: true,
      notes: { monday: "", tuesday: "", wednesday: "", thursday: "", friday: "" },
      staff: [
        {
          id: "s1", name: "Anna Johansson", weeklyHours: "37h",
          shifts: {
            monday: { start: "08:00", end: "16:00" },
            tuesday: { start: "08:00", end: "16:00" },
            wednesday: { start: "08:00", end: "16:00" },
            thursday: { start: "08:00", end: "16:00" },
            friday: { start: "08:00", end: "16:00" },
          },
        },
        {
          id: "s2", name: "Erik Andersson", weeklyHours: "37h",
          shifts: {
            monday: { start: "08:00", end: "16:00" },
            tuesday: { start: "08:00", end: "16:00" },
            wednesday: { start: "08:00", end: "16:00" },
            thursday: { start: "08:00", end: "16:00" },
            friday: { start: "08:00", end: "16:00" },
          },
        },
        {
          id: "s3", name: "Maria Svensson", weeklyHours: "37h",
          shifts: {
            monday: { start: "08:00", end: "16:00" },
            tuesday: { start: "08:00", end: "16:00" },
            wednesday: { start: "08:00", end: "16:00" },
            thursday: { start: "08:00", end: "16:00" },
            friday: { start: "08:00", end: "16:00" },
          },
        },
      ],
    },
    {
      id: "2",
      name: "Regnbuen",
      hours: "06:30 - 17:00",
      staffCount: 2,
      childrenCount: 9,
      isFullyStaffed: false,
      notes: { monday: "", tuesday: "", wednesday: "", thursday: "", friday: "" },
      staff: [
        {
          id: "s4", name: "Lars Nielsen", weeklyHours: "37h",
          shifts: {
            monday: { start: "06:30", end: "14:30" },
            tuesday: { start: "06:30", end: "14:30" },
            wednesday: null,
            thursday: { start: "06:30", end: "14:30" },
            friday: { start: "06:30", end: "14:30" },
          },
        },
      ],
    },
  ],
};
// ─────────────────────────────────────────────────────────────────────────────

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"] as const;
const DAY_LABELS = [
  { label: "Monday", sub: "Apr 13" },
  { label: "Tuesday", sub: "Apr 14" },
  { label: "Wednesday", sub: "Apr 15" },
  { label: "Thursday", sub: "Apr 16" },
  { label: "Friday", sub: "Apr 17" },
];

function getMondayOfCurrentWeek(): string {
  const today = new Date();
  const day = today.getDay(); 
  const diff = day === 0 ? -6 : 1 - day; 
  const monday = new Date(today);
  monday.setDate(today.getDate() + diff);
  return monday.toISOString().split("T")[0];
}
export default function ScheduleGrid() {
  const [schedule, setSchedule] = useState<WeekSchedule | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  const fetchSchedule = async (weekStart: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/schedule?weekStart=${weekStart}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        //intet skema
        return;
      }

      const data: WeekSchedule = await res.json();
      setSchedule(data);
    } catch {
      alert("Kunne ikke forbinde til serveren");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const monday = getMondayOfCurrentWeek();
    fetchSchedule(monday);
  }, []);

  const goToPrevWeek = () => {
    alert("Previous week (connect to backend)");
  };

  const goToNextWeek = () => {
    alert("Next week (connect to backend)");
  };

  const toggleCollapse = (id: string) =>
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));

  const collapseAll = () => {
    const all: Record<string, boolean> = {};
    schedule.houses.forEach((h) => (all[h.id] = true));
    setCollapsed(all);
  };

  const expandAll = () => setCollapsed({});

  const collapseGreen = () => {
    const all: Record<string, boolean> = {};
    schedule.houses
      .filter((h) => h.isFullyStaffed)
      .forEach((h) => (all[h.id] = true));
    setCollapsed((prev) => ({ ...prev, ...all }));
  };

  // TODO: POST /api/schedule/extra-coverage { houseId, day, weekStart }
  const handleAddCoverage = (houseId: string, day: string) => {
    alert(`Add coverage for house ${houseId} on ${day} (connect to backend)`);
  };

  // TODO: POST /api/schedule/assign-substitute { shiftId, substituteId }
  const handleAssignSub = (staffId: string, day: string) => {
    alert(`Assign substitute for ${staffId} on ${day} (connect to backend)`);
  };

  if (loading) return <div style={loadingBox}>Henter skema...</div>;
  if (!schedule) return <div style={loadingBox}>Ingen data</div>;

  return (
    <div style={wrapper}>
      {/* ── Week navigation ─────────────────────────────────────────────── */}
      <div style={weekNav}>
        <button style={navBtn} onClick={goToPrevWeek}>‹ Previous Week</button>
        <span style={weekLabel}>{schedule.weekLabel}</span>
        <button style={navBtn} onClick={goToNextWeek}>Next Week ›</button>
      </div>

      {/* ── Collapse controls ───────────────────────────────────────────── */}
      <div style={collapseBar}>
        <button style={collapseBtn} onClick={collapseAll}>↙ Kollaps alle</button>
        <button style={collapseBtn} onClick={expandAll}>↗ Åbn alle</button>
        <button style={{ ...collapseBtn, color: "#16a34a", borderColor: "#16a34a" }} onClick={collapseGreen}>
          ✓ Kollaps grønne huse
        </button>
      </div>

      {/* ── Grid ────────────────────────────────────────────────────────── */}
      <div style={grid}>
        {/* Column headers */}
        <div style={colHeader} />
        {DAY_LABELS.map((d) => (
          <div key={d.label} style={colHeader}>
            <div style={dayName}>{d.label}</div>
            <div style={daySub}>{d.sub}</div>
          </div>
        ))}

        {/* Houses */}
        {schedule.houses.map((house) => (
          <HouseRows
            key={house.id}
            house={house}
            collapsed={!!collapsed[house.id]}
            onToggle={() => toggleCollapse(house.id)}
            onAddCoverage={handleAddCoverage}
            onAssignSub={handleAssignSub}
          />
        ))}
      </div>
    </div>
  );
}

// ─── House rows ──────────────────────────────────────────────────────────────

function HouseRows({
  house, collapsed, onToggle, onAddCoverage, onAssignSub,
}: {
  house: HouseSchedule;
  collapsed: boolean;
  onToggle: () => void;
  onAddCoverage: (houseId: string, day: string) => void;
  onAssignSub: (staffId: string, day: string) => void;
}) {
  const bg = house.isFullyStaffed ? "#f0fdf4" : "#fff7ed";
  const border = house.isFullyStaffed ? "#86efac" : "#fdba74";
  const textColor = house.isFullyStaffed ? "#15803d" : "#c2410c";

  return (
    <>
      {/* House header row */}
      <div style={{ ...houseHeader, backgroundColor: bg, borderColor: border, gridColumn: "1 / -1" }}>
        <button style={collapseArrow} onClick={onToggle}>
          {collapsed ? "▶" : "▲"}
        </button>
        <span style={{ ...houseName, color: textColor }}>{house.name}</span>
        <span style={houseMeta}>{house.hours}</span>
        <span style={houseMeta}>{house.staffCount} staff</span>
        <span style={houseMeta}>{house.childrenCount} børn</span>
        <span style={{ marginLeft: "auto", cursor: "pointer" }}>⚙</span>
      </div>

      {!collapsed && (
        <>
          {/* Notes row */}
          <div style={rowLabel}>Noter</div>
          {DAYS.map((day) => (
            <div key={day} style={noteCell}>
              {house.notes[day] || <span style={{ color: "#d1d5db" }}>-</span>}
            </div>
          ))}

          {/* Staff rows */}
          {house.staff.map((staff) => (
            <StaffShiftRow
              key={staff.id}
              staff={staff}
              onAssignSub={onAssignSub}
            />
          ))}

          {/* Extra Coverage row */}
          <div style={{ ...rowLabel, color: "#7c3aed" }}>👤 Extra Coverage</div>
          {DAYS.map((day) => (
            <div key={day} style={addCoverageCell} onClick={() => onAddCoverage(house.id, day)}>
              + Add
            </div>
          ))}
        </>
      )}
    </>
  );
}

// ─── Staff shift row ─────────────────────────────────────────────────────────

function StaffShiftRow({
  staff, onAssignSub,
}: {
  staff: StaffRow;
  onAssignSub: (staffId: string, day: string) => void;
}) {
  return (
    <>
      <div style={rowLabel}>
        <span style={staffDot} />
        {staff.name}{" "}
        <span style={{ color: "#9ca3af", fontSize: "12px" }}>({staff.weeklyHours})</span>
      </div>
      {DAYS.map((day) => {
        const slot: ShiftSlot = staff.shifts[day];
        return (
          <div key={day} style={shiftCell}>
            {slot ? (
              <>
                <span style={shiftTime}>{slot.start} - {slot.end}</span>
                <button
                  style={subIcon}
                  title="Assign substitute"
                  onClick={() => onAssignSub(staff.id, day)}
                >
                  👤
                </button>
              </>
            ) : (
              <span style={{ color: "#d1d5db" }}>—</span>
            )}
          </div>
        );
      })}
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const wrapper: React.CSSProperties = {
  fontFamily: fonts.base,
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const weekNav: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  backgroundColor: "#f9fafb",
  padding: "14px 20px",
  borderRadius: "12px",
  border: `1px solid ${colors.border}`,
};

const navBtn: React.CSSProperties = {
  padding: "8px 16px",
  borderRadius: "8px",
  border: `1px solid ${colors.border}`,
  backgroundColor: colors.white,
  cursor: "pointer",
  fontSize: fontSizes.body,
  color: colors.textDark,
};

const weekLabel: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: "bold",
  color: colors.textDark,
};

const collapseBar: React.CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
};

const collapseBtn: React.CSSProperties = {
  padding: "6px 14px",
  borderRadius: "8px",
  border: `1px solid ${colors.border}`,
  backgroundColor: colors.white,
  cursor: "pointer",
  fontSize: "13px",
  color: colors.textDark,
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "200px repeat(5, 1fr)",
  gap: "1px",
  backgroundColor: colors.border,
  border: `1px solid ${colors.border}`,
  borderRadius: "12px",
  overflow: "hidden",
};

const colHeader: React.CSSProperties = {
  backgroundColor: "#f9fafb",
  padding: "12px 8px",
  textAlign: "center",
};

const dayName: React.CSSProperties = {
  fontWeight: "bold",
  fontSize: fontSizes.body,
  color: colors.textDark,
};

const daySub: React.CSSProperties = {
  fontSize: "12px",
  color: colors.textMid,
};

const houseHeader: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  padding: "12px 16px",
  border: "1px solid",
  borderLeft: "none",
  borderRight: "none",
};

const collapseArrow: React.CSSProperties = {
  background: "none",
  border: "none",
  cursor: "pointer",
  fontSize: "12px",
};

const houseName: React.CSSProperties = {
  fontWeight: "bold",
  fontSize: "15px",
};

const houseMeta: React.CSSProperties = {
  fontSize: "13px",
  color: colors.textMid,
};

const rowLabel: React.CSSProperties = {
  backgroundColor: colors.white,
  padding: "10px 16px",
  fontSize: "13px",
  color: colors.textDark,
  display: "flex",
  alignItems: "center",
  gap: "6px",
  borderBottom: `1px solid ${colors.border}`,
};

const staffDot: React.CSSProperties = {
  width: "8px",
  height: "8px",
  borderRadius: "50%",
  backgroundColor: "#22c55e",
  flexShrink: 0,
};

const shiftCell: React.CSSProperties = {
  backgroundColor: colors.white,
  padding: "10px 8px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  borderBottom: `1px solid ${colors.border}`,
  fontSize: "13px",
};

const shiftTime: React.CSSProperties = {
  color: colors.textDark,
};

const subIcon: React.CSSProperties = {
  background: "none",
  border: "none",
  cursor: "pointer",
  fontSize: "14px",
  opacity: 0.5,
};

const noteCell: React.CSSProperties = {
  backgroundColor: colors.white,
  padding: "10px 8px",
  fontSize: "13px",
  color: colors.textMid,
  borderBottom: `1px solid ${colors.border}`,
};

const addCoverageCell: React.CSSProperties = {
  backgroundColor: "#faf5ff",
  padding: "10px 8px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "13px",
  color: "#7c3aed",
  cursor: "pointer",
  border: `1px dashed #c4b5fd`,
};

const loadingBox: React.CSSProperties = {
  padding: "40px",
  textAlign: "center",
  color: colors.textMid,
};
