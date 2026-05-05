import React, { useEffect, useState } from "react";
import { colors, fonts, fontSizes } from "../styles/theme";
import type { WeekSchedule, HouseSchedule, StaffRow, ShiftSlot, ExtraCoverageSlot, AvailableSub } from "../types/schedule";
import api from "../services/api";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"] as const;

function getDayLabels(weekStart: string) {
  const monday = new Date(weekStart + "T00:00:00");
  return Array.from({ length: 5 }, (_, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return {
      label: date.toLocaleDateString("da-DK", { weekday: "long" }),
      sub: date.toLocaleDateString("da-DK", { month: "short", day: "numeric" }),
    };
  });
}

function getMondayOfCurrentWeek(): string {
  const today = new Date();
  const day = today.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + diff));
  return monday.toISOString().split("T")[0];
}

function dayNameToDate(weekStart: string, dayIndex: number): string {
  const [y, m, d] = weekStart.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + dayIndex));
  return date.toISOString().split("T")[0];
}

// ─── Modal state types ────────────────────────────────────────────────────────

type AbsenceModalState = {
  staffId: number;
  shiftId: number;
  date: string;
  staffName: string;
  houseName: string;
} | null;

type SubPickerState = {
  shiftId: number | null;   // null = extra coverage
  houseId: number | null;   // set if extra coverage
  date: string;
} | null;

type NoteModalState = {
  houseId: number;
  houseName: string;
  date: string;
  currentNote: string;
} | null;

type EditShiftModalState = {
  shiftId: number;
  staffName: string;
  houseName: string;
  date: string;
  currentStart: string;
  currentEnd: string;
} | null;

type HouseEditState = {
  houseId: number;
  houseName: string;
  children: number;
  norm: number;
} | null;

// ─── Main component ───────────────────────────────────────────────────────────

export default function ScheduleGrid() {
  const [currentWeekStart, setCurrentWeekStart] = useState<string>(getMondayOfCurrentWeek());
  const [schedule, setSchedule] = useState<WeekSchedule | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [noteModal, setNoteModal] = useState<NoteModalState>(null);
  const [noteText, setNoteText] = useState("");
  const [editShiftModal, setEditShiftModal] = useState<EditShiftModalState>(null);
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [applyToFuture, setApplyToFuture] = useState(false);
  const [houseEdit, setHouseEdit] = useState<HouseEditState>(null);
  const [editChildren, setEditChildren] = useState(0);
  const [editNorm, setEditNorm] = useState(0);


  const openNoteModal = (houseId: number, houseName: string, date: string, currentNote: string) => {
    setNoteText(currentNote);
    setNoteModal({ houseId, houseName, date, currentNote });
  };

  const handleSaveNote = async () => {
    if (!noteModal) return;
    try {
      await api.post("/notes", {
        houseId: noteModal.houseId,
        date: noteModal.date,
        note: noteText,
      });
      setNoteModal(null);
      fetchSchedule(currentWeekStart);
    } catch {
      alert("Kunne ikke gemme note");
    }
  };

  const handleRemoveAbsence = async (absenceId: number) => {
    try {
      await api.delete(`/absences/${absenceId}`);
      fetchSchedule(currentWeekStart);
    } catch {
      alert("Kunne ikke fjerne fravær");
    }
  };

  const handleRemoveExtraCoverage = async (shiftId: number) => {
    try {
      await api.delete(`/shifts/${shiftId}`);
      fetchSchedule(currentWeekStart);
    } catch {
      alert("Kunne ikke fjerne ekstra dækning");
    }
  };

  const openEditShiftModal = (
    shiftId: number,
    staffName: string,
    houseName: string,
    date: string,
    currentStart: string,
    currentEnd: string
  ) => {
    setEditStart(currentStart);
    setEditEnd(currentEnd);
    setApplyToFuture(false);
    setEditShiftModal({ shiftId, staffName, houseName, date, currentStart, currentEnd });
  };

  const openHouseEdit = (house: HouseSchedule) => {
    setEditChildren(house.childrenCount);
    setEditNorm(house.norm);
    setHouseEdit({ houseId: house.id, houseName: house.name, children: house.childrenCount, norm: house.norm });
  };

  const handleSaveHouse = async () => {
    if (!houseEdit) return;
    if (editChildren < 0 || editNorm < 1) {
      alert("Børn kan ikke være negativt og normering skal være mindst 1");
      return;
    }
    try {
      await api.patch(`/houses/${houseEdit.houseId}`, {
        children: editChildren,
        norm: editNorm,
      });
      setHouseEdit(null);
      fetchSchedule(currentWeekStart);
    } catch {
      alert("Kunne ikke gemme ændringer");
    }
  };

  const handleSaveShiftHours = async () => {
    if (!editShiftModal) return;
    try {
      await api.patch(`/staff/shifts/${editShiftModal.shiftId}/hours`, {
        start: editStart,
        end: editEnd,
        applyToFuture,
        weekStart: currentWeekStart,
      });
      setEditShiftModal(null);
      fetchSchedule(currentWeekStart);
    } catch {
      alert("Kunne ikke gemme ændringer");
    }
  };


  // Absence modal
  const [absenceModal, setAbsenceModal] = useState<AbsenceModalState>(null);
  const [absenceNote, setAbsenceNote] = useState("");
  const [absenceFullDay, setAbsenceFullDay] = useState(true);

  // Sub picker modal
  const [subPicker, setSubPicker] = useState<SubPickerState>(null);
  const [availableSubs, setAvailableSubs] = useState<AvailableSub[]>([]);

  // ── Data fetching ───────────────────────────────────────────────────────────

  const fetchSchedule = async (weekStart: string) => {
    setLoading(true);
    try {
      const res = await api.get<WeekSchedule>(`/schedule?weekStart=${weekStart}`);
      setSchedule(res.data);
    } catch {
      alert("Kunne ikke hente skema");
    } finally {
      setLoading(false);
    }
  };

  const goToWeek = async (weekStart: string) => {
    setCurrentWeekStart(weekStart);
    try {
      await api.post("/shifts/generate-week", { weekStart });
    } catch {
      // Ignore — shifts may already exist
    }
    fetchSchedule(weekStart);
  };

  useEffect(() => {
    const monday = getMondayOfCurrentWeek();
    setCurrentWeekStart(monday);
    api.post("/shifts/generate-week", { weekStart: monday }).catch(() => { });
    fetchSchedule(monday);
  }, []);

  const goToPrevWeek = () => {
    const [y, m, d] = currentWeekStart.split("-").map(Number);
    const prev = new Date(Date.UTC(y, m - 1, d - 7));
    goToWeek(prev.toISOString().split("T")[0]);
  };

  const goToNextWeek = () => {
    const [y, m, d] = currentWeekStart.split("-").map(Number);
    const next = new Date(Date.UTC(y, m - 1, d + 7));
    goToWeek(next.toISOString().split("T")[0]);
  };

  // ── Collapse controls ───────────────────────────────────────────────────────

  const toggleCollapse = (id: string) =>
    setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));

  const collapseAll = () => {
    const all: Record<string, boolean> = {};
    schedule!.houses.forEach(h => (all[String(h.id)] = true));
    setCollapsed(all);
  };

  const expandAll = () => setCollapsed({});

  const collapseGreen = () => {
    const all: Record<string, boolean> = {};
    schedule!.houses.filter(h => h.staffingStatus === "green").forEach(h => (all[String(h.id)] = true));
    setCollapsed(prev => ({ ...prev, ...all }));
  };

  // ── Absence modal ───────────────────────────────────────────────────────────

  const openAbsenceModal = (staffId: number, shiftId: number, date: string, staffName: string, houseName: string) => {
    setAbsenceNote("");
    setAbsenceFullDay(true);
    setAbsenceModal({ staffId, shiftId, date, staffName, houseName });
  };

  const handleSetAbsence = async () => {
    if (!absenceModal) return;
    try {
      await api.post("/absences", {
        staffId: absenceModal.staffId,
        date: absenceModal.date,
        isFullDay: absenceFullDay,
        comment: absenceNote || undefined,
      });
      setAbsenceModal(null);
      fetchSchedule(currentWeekStart);
    } catch {
      alert("Kunne ikke oprette fravær");
    }
  };

  // ── Sub picker ──────────────────────────────────────────────────────────────

  const openSubPicker = async (shiftId: number | null, houseId: number | null, date: string) => {
    try {
      const res = await api.get<AvailableSub[]>(`/absences/available-subs?date=${date}`);
      setAvailableSubs(res.data);
      setSubPicker({ shiftId, houseId, date });
    } catch {
      alert("Kunne ikke hente vikarer");
    }
  };

  const handleAssignSub = async (substituteId: number) => {
    if (!subPicker) return;
    try {
      if (subPicker.shiftId !== null) {
        // Assign to existing shift (staff is absent)
        await api.post("/schedule/assign-substitute", {
          shiftId: subPicker.shiftId,
          substituteId,
        });
      } else {
        // Create extra coverage shift and assign sub
        await api.post("/schedule/extra-coverage", {
          houseId: subPicker.houseId,
          date: subPicker.date,
          start: "08:00",
          end: "16:00",
          substituteId,
        });
      }
      setSubPicker(null);
      fetchSchedule(currentWeekStart);
    } catch {
      alert("Kunne ikke tildele vikar");
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  if (loading) return <div style={loadingBox}>Henter skema...</div>;
  if (!schedule) return <div style={loadingBox}>Ingen data</div>;

  const dayLabels = getDayLabels(schedule.weekStart);

  return (
    <div style={wrapper}>

      {/* Week navigation */}
      <div style={weekNav}>
        <button style={navBtn} onClick={goToPrevWeek}>‹ Sidste uge</button>
        <span style={weekLabel}>
          {new Date(schedule.weekStart + "T00:00:00").toLocaleDateString("da-DK", { day: "numeric", month: "long" })}
          {" – "}
          {new Date(dayNameToDate(schedule.weekStart, 4) + "T00:00:00").toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" })}
        </span>
        <button style={navBtn} onClick={goToNextWeek}>Næste uge ›</button>
      </div>

      {/* Collapse controls */}
      <div style={collapseBar}>
        <button style={collapseBtn} onClick={collapseAll}>↙ Kollaps alle</button>
        <button style={collapseBtn} onClick={expandAll}>↗ Åbn alle</button>
        <button style={{ ...collapseBtn, color: "#16a34a", borderColor: "#16a34a" }} onClick={collapseGreen}>
          ✓ Kollaps grønne huse
        </button>
      </div>

      {/* Grid */}
      <div style={grid}>
        <div style={colHeader} />
        {dayLabels.map((d) => (
          <div key={d.label} style={colHeader}>
            <div style={dayName}>{d.label}</div>
            <div style={daySub}>{d.sub}</div>
          </div>
        ))}

        {schedule.houses.map((house) => (
          <HouseRows
            key={String(house.id)}
            house={house}
            weekStart={schedule.weekStart}
            collapsed={!!collapsed[String(house.id)]}
            onToggle={() => toggleCollapse(String(house.id))}
            onMarkAbsent={openAbsenceModal}
            onOpenSubPicker={openSubPicker}
            onRemoveExtraCoverage={handleRemoveExtraCoverage}
            onRemoveAbsence={handleRemoveAbsence}
            onOpenNote={openNoteModal}
            onEditShift={openEditShiftModal}
            onOpenHouseEdit={() => openHouseEdit(house)}
          />
        ))}
      </div>

      {/* ── Absence modal ──────────────────────────────────────────────────── */}
      {absenceModal && (
        <div style={overlay}>
          <div style={modal}>
            <button style={modalClose} onClick={() => setAbsenceModal(null)}>✕</button>
            <h3 style={modalTitle}>Sæt fravær — {absenceModal.staffName}</h3>
            <p style={modalSub}>
              {absenceModal.houseName} · {new Date(absenceModal.date + "T00:00:00").toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "short", year: "numeric" })}
            </p>

            <div style={radioRow}>
              <label style={radioLabel}>
                <input type="radio" checked={absenceFullDay} onChange={() => setAbsenceFullDay(true)} />
                Heldagsfravær
              </label>
              <label style={radioLabel}>
                <input type="radio" checked={!absenceFullDay} onChange={() => setAbsenceFullDay(false)} />
                Delvist fravær
              </label>
            </div>

            <textarea
              style={textArea}
              placeholder="Bemærkning (valgfrit)..."
              value={absenceNote}
              onChange={e => setAbsenceNote(e.target.value)}
            />

            <button style={primaryBtn} onClick={handleSetAbsence}>Sæt fravær</button>
          </div>
        </div>
      )}

      {/* ── Sub picker modal ───────────────────────────────────────────────── */}
      {subPicker && (
        <div style={overlay}>
          <div style={modal}>
            <button style={modalClose} onClick={() => setSubPicker(null)}>✕</button>
            <h3 style={modalTitle}>Vælg vikar</h3>
            <p style={modalSub}>
              {new Date(subPicker.date + "T00:00:00").toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "short" })}
            </p>

            {availableSubs.length === 0 ? (
              <p style={{ color: colors.textMid, textAlign: "center", padding: "20px" }}>
                Ingen ledige vikarer denne dag
              </p>
            ) : (
              <div style={subList}>
                {availableSubs.map(sub => (
                  <button key={sub.staffId} style={subRow} onClick={() => handleAssignSub(sub.staffId)}>
                    👤 {sub.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {noteModal && (
        <div style={overlay}>
          <div style={modal}>
            <button style={modalClose} onClick={() => setNoteModal(null)}>✕</button>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
              <span style={{ fontSize: "20px" }}>🗒️</span>
              <h3 style={modalTitle}>Rediger note</h3>
            </div>
            <p style={{ ...modalSub, marginBottom: "4px" }}><strong>{noteModal.houseName}</strong></p>
            <p style={modalSub}>
              {new Date(noteModal.date + "T00:00:00").toLocaleDateString("da-DK", {
                weekday: "long", day: "numeric", month: "long", year: "numeric"
              })}
            </p>
            <p style={{ ...modalSub, marginBottom: "16px" }}>Rediger din note her.</p>

            <label style={{ fontSize: "13px", fontWeight: "bold", color: colors.textDark, display: "block", marginBottom: "6px" }}>
              Note
            </label>
            <textarea
              style={{ ...textArea, borderColor: "#f97316", outline: "none" }}
              placeholder="Skriv en note..."
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              autoFocus
            />

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                style={{ ...primaryBtn, backgroundColor: colors.white, color: colors.textDark, border: `1px solid ${colors.border}` }}
                onClick={() => setNoteModal(null)}
              >
                Annuller
              </button>
              <button style={{ ...primaryBtn, backgroundColor: "#f97316" }} onClick={handleSaveNote}>
                Gem note
              </button>
            </div>
          </div>
        </div>
      )}

      {editShiftModal && (
        <div style={overlay}>
          <div style={modal}>
            <button style={modalClose} onClick={() => setEditShiftModal(null)}>✕</button>
            <h3 style={modalTitle}>Edit Work Time</h3>
            <p style={modalSub}>
              {editShiftModal.staffName} - {editShiftModal.houseName} -{" "}
              {new Date(editShiftModal.date + "T00:00:00").toLocaleDateString("en-GB", {
                weekday: "long", day: "numeric", month: "short"
              })}
            </p>

            <label style={fieldLabel}>Start Time</label>
            <input
              style={{ ...fieldInput, marginBottom: "16px" }}
              type="text"
              pattern="[0-2][0-9]:[0-5][0-9]"
              placeholder="HH:MM"
              value={editStart}
              onChange={e => setEditStart(e.target.value)}
            />

            <label style={fieldLabel}>End Time</label>
            <input
              style={{ ...fieldInput, marginBottom: "20px" }}
              type="text"
              pattern="[0-2][0-9]:[0-5][0-9]"
              placeholder="HH:MM"
              value={editEnd}
              onChange={e => setEditEnd(e.target.value)}
            />

            <label style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: colors.textDark, marginBottom: "24px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={applyToFuture}
                onChange={e => setApplyToFuture(e.target.checked)}
                style={{ width: "18px", height: "18px", cursor: "pointer" }}
              />
              Apply to all future days for this employee
            </label>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                style={{ ...primaryBtn, backgroundColor: colors.white, color: colors.textDark, border: `1px solid ${colors.border}` }}
                onClick={() => setEditShiftModal(null)}
              >
                Cancel
              </button>
              <button style={{ ...primaryBtn, backgroundColor: colors.textDark }} onClick={handleSaveShiftHours}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {houseEdit && (
        <div style={overlay}>
          <div style={modal}>
            <button style={modalClose} onClick={() => setHouseEdit(null)}>✕</button>
            <h3 style={modalTitle}>Rediger — {houseEdit.houseName}</h3>
            <p style={{ ...modalSub, marginBottom: "20px" }}>
              Opdater antal børn og normering
            </p>

            <label style={fieldLabel}>Antal børn</label>
            <input
              style={{ ...fieldInput, marginBottom: "16px" }}
              type="number"
              min={0}
              value={editChildren}
              onChange={e => setEditChildren(Math.max(0, Number(e.target.value)))}
            />

            <label style={fieldLabel}>Normering (børn pr. voksen)</label>
            <input
              style={{ ...fieldInput, marginBottom: "8px" }}
              type="number"
              min={1}
              value={editNorm}
              onChange={e => setEditNorm(Math.max(1, Number(e.target.value)))}
            />

            <p style={{ fontSize: "12px", color: colors.textMid, margin: "0 0 20px" }}>
              Krævet personale: {editNorm > 0 ? Math.ceil(editChildren / editNorm) : 0}
            </p>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                style={{ ...primaryBtn, backgroundColor: colors.white, color: colors.textDark, border: `1px solid ${colors.border}` }}
                onClick={() => setHouseEdit(null)}
              >
                Annuller
              </button>
              <button style={primaryBtn} onClick={handleSaveHouse}>
                Gem ændringer
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}

// ─── House rows ───────────────────────────────────────────────────────────────

function HouseRows({
  house, weekStart, collapsed, onToggle, onMarkAbsent, onOpenSubPicker, onRemoveExtraCoverage, onRemoveAbsence, onOpenNote, onEditShift, onOpenHouseEdit
}: {
  house: HouseSchedule;
  weekStart: string;
  collapsed: boolean;
  onToggle: () => void;
  onMarkAbsent: (staffId: number, shiftId: number, date: string, staffName: string, houseName: string) => void;
    onOpenSubPicker: (shiftId: number | null, houseId: number | null, date: string) => void;
  onRemoveExtraCoverage: (shiftId: number) => void;
    onRemoveAbsence: (absenceId: number) => void;
    onOpenNote: (houseId: number, houseName: string, date: string, currentNote: string) => void;
    onEditShift: (shiftId: number, staffName: string, houseName: string, date: string, start: string, end: string) => void;
    onOpenHouseEdit: () => void;


}) {
  const bg = house.staffingStatus === "green" ? "#f0fdf4"
    : house.staffingStatus === "orange" ? "#fff7ed"
      : "#fef2f2";
  const border = house.staffingStatus === "green" ? "#86efac"
    : house.staffingStatus === "orange" ? "#fdba74"
      : "#fca5a5";
  const textColor = house.staffingStatus === "green" ? "#15803d"
    : house.staffingStatus === "orange" ? "#c2410c"
      : "#991b1b";


  return (
    <>
      {/* House header */}
      <div style={{ ...houseHeader, backgroundColor: bg, borderColor: border, gridColumn: "1 / -1" }}>
        <button style={collapseArrow} onClick={onToggle}>{collapsed ? "▶" : "▲"}</button>
        <span style={{ ...houseName, color: textColor }}>{house.name}</span>
        <span style={houseMeta}>{house.hours}</span>
        <span style={houseMeta}>{house.staffCount} staff</span>
        <span style={houseMeta}>{house.childrenCount} børn</span>
        <span
          style={{ marginLeft: "auto", cursor: "pointer", fontSize: "16px" }}
          title="Rediger hus"
          onClick={onOpenHouseEdit}
        >
          ⚙
        </span>
      </div>

      {!collapsed && (
        <>
          {/* Notes row */}
          <div style={rowLabel}>Noter</div>
          {DAYS.map((day, i) => {
            const date = dayNameToDate(weekStart, i);
            const note = house.notes[day];
            return (
              <div
                key={day}
                style={{
                  ...noteCell,
                  backgroundColor: note ? "#fefce8" : colors.white,
                  cursor: "pointer",
                  borderBottom: note ? "1px solid #fde68a" : `1px solid ${colors.border}`,
                }}
                title="Klik for at redigere note"
                onClick={() => onOpenNote(house.id, house.name, date, note || "")}
              >
                {note
                  ? <span style={{ color: "#92400e", fontSize: "12px" }}>{note}</span>
                  : <span style={{ color: "#d1d5db" }}>-</span>
                }
              </div>
            );
          })}

          {/* Staff rows */}
          {house.staff.map(staff => (
            <StaffShiftRow
              key={String(staff.id)}
              staff={staff}
              houseName={house.name}
              weekStart={weekStart}
              onMarkAbsent={onMarkAbsent}
              onOpenSubPicker={onOpenSubPicker}
              onRemoveAbsence={onRemoveAbsence}
              onEditShift={onEditShift}
            />
          ))}

          {/* Extra Coverage row */}
          <div style={{ ...rowLabel, color: "#7c3aed" }}>👤 Ekstra dækning</div>
          {DAYS.map((day, i) => {
            const slots: ExtraCoverageSlot[] = house.extraCoverage?.[day] ?? [];
            const date = dayNameToDate(weekStart, i);

            return (
              <div key={day} style={extraCell}>
                {slots.map(slot => (
                  <div key={slot.shiftId} style={{ ...extraSlot, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "12px", color: "#7c3aed" }}>
                      {slot.assignedSub ? slot.assignedSub.name : "—"}
                    </span>
                    <button style={removeBtn} title="Fjern" onClick={() => onRemoveExtraCoverage(slot.shiftId)}>
                      ✕
                    </button>
                  </div>
                ))}
                <div
                  style={addCoverageBtn}
                  onClick={() => onOpenSubPicker(null, house.id, date)}
                >
                  + Tilføj
                </div>
              </div>
            );
          })}
        </>
      )}
    </>
  );
}

// ─── Staff shift row ──────────────────────────────────────────────────────────

function StaffShiftRow({
  staff, houseName, weekStart, onMarkAbsent, onOpenSubPicker, onRemoveAbsence, onEditShift
}: {
  staff: StaffRow;
  houseName: string;
  weekStart: string;
  onMarkAbsent: (staffId: number, shiftId: number, date: string, staffName: string, houseName: string) => void;
    onOpenSubPicker: (shiftId: number | null, houseId: number | null, date: string) => void;
    onRemoveAbsence: (absenceId: number) => void;
  onEditShift: (shiftId: number, staffName: string, houseName: string, date: string, start: string, end: string) => void;

}) {
  return (
    <>
      <div style={rowLabel}>
        <span style={staffDot} />
        {staff.name}{" "}
        <span style={{ color: "#9ca3af", fontSize: "12px" }}>({staff.weeklyHours})</span>
      </div>
      {DAYS.map((day, i) => {
        const slot: ShiftSlot = staff.shifts[day];
        const date = dayNameToDate(weekStart, i);

        return (
          <div key={day} style={shiftCell}>
            {slot ? (
              slot.hasAbsence ? (
                slot.assignedSub ? (
                  // Absent — sub assigned
                  <div style={{ ...subAssignedCell, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "12px", color: "#7c3aed" }}>
                      👤 {slot.assignedSub.name}
                    </span>
                    <button style={removeBtn} title="Fjern fravær" onClick={() => onRemoveAbsence(slot.absenceId!)}>
                      ✕
                    </button>
                  </div>
                ) : (
                  // Absent — no sub yet
                   <div style={{ display: "flex", gap: "6px", width: "100%" }}>
                     <div style={{ ...addSubCell, flex: 1 }} onClick={() => onOpenSubPicker(slot.shiftId, null, date)}>
                       + Tilføj vikar
                     </div>
                      <button style={removeBtn} title="Fjern fravær" onClick={() => onRemoveAbsence(slot.absenceId!)}>
                       ✕
                     </button>
                   </div>
                )
              ) : (
                // Normal shift
                <>
                    <button
                      style={shiftTimeBtn}
                      onClick={() => onEditShift(slot.shiftId, staff.name, houseName, date, slot.start, slot.end)}
                    >
                      {slot.start} - {slot.end}
                    </button>
                    <button
                      style={absentBtn}
                      title="Sæt fravær"
                      onClick={() => onMarkAbsent(staff.id, slot.shiftId, date, staff.name, houseName)}
                    >
                      👤
                    </button>
                </>
              )
            ) : (
              <span style={{ color: "#d1d5db" }}>—</span>
            )}
          </div>
        );
      })}
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const wrapper: React.CSSProperties = { fontFamily: fonts.base, display: "flex", flexDirection: "column", gap: "12px" };

const weekNav: React.CSSProperties = {
  display: "flex", justifyContent: "space-between", alignItems: "center",
  backgroundColor: "#f9fafb", padding: "14px 20px", borderRadius: "12px",
  border: `1px solid ${colors.border}`,
};

const navBtn: React.CSSProperties = {
  padding: "8px 16px", borderRadius: "8px", border: `1px solid ${colors.border}`,
  backgroundColor: colors.white, cursor: "pointer", fontSize: fontSizes.body, color: colors.textDark,
};

const weekLabel: React.CSSProperties = { fontSize: "18px", fontWeight: "bold", color: colors.textDark };

const collapseBar: React.CSSProperties = { display: "flex", gap: "8px", flexWrap: "wrap" };

const collapseBtn: React.CSSProperties = {
  padding: "6px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`,
  backgroundColor: colors.white, cursor: "pointer", fontSize: "13px", color: colors.textDark,
};

const grid: React.CSSProperties = {
  display: "grid", gridTemplateColumns: "200px repeat(5, 1fr)",
  gap: "1px", backgroundColor: colors.border,
  border: `1px solid ${colors.border}`, borderRadius: "12px", overflow: "hidden",
};

const colHeader: React.CSSProperties = { backgroundColor: "#f9fafb", padding: "12px 8px", textAlign: "center" };
const dayName: React.CSSProperties = { fontWeight: "bold", fontSize: fontSizes.body, color: colors.textDark };
const daySub: React.CSSProperties = { fontSize: "12px", color: colors.textMid };

const houseHeader: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: "12px",
  padding: "12px 16px", border: "1px solid", borderLeft: "none", borderRight: "none",
};

const collapseArrow: React.CSSProperties = { background: "none", border: "none", cursor: "pointer", fontSize: "12px" };
const houseName: React.CSSProperties = { fontWeight: "bold", fontSize: "15px" };
const houseMeta: React.CSSProperties = { fontSize: "13px", color: colors.textMid };

const rowLabel: React.CSSProperties = {
  backgroundColor: colors.white, padding: "10px 16px", fontSize: "13px",
  color: colors.textDark, display: "flex", alignItems: "center", gap: "6px",
  borderBottom: `1px solid ${colors.border}`,
};

const staffDot: React.CSSProperties = {
  width: "8px", height: "8px", borderRadius: "50%",
  backgroundColor: "#22c55e", flexShrink: 0,
};

const shiftCell: React.CSSProperties = {
  backgroundColor: colors.white, padding: "10px 8px",
  display: "flex", alignItems: "center", justifyContent: "space-between",
  borderBottom: `1px solid ${colors.border}`, fontSize: "13px", minHeight: "40px",
};

const absentBtn: React.CSSProperties = {
  background: "none", border: "none", cursor: "pointer", fontSize: "14px", opacity: 0.5,
};

const addSubCell: React.CSSProperties = {
  width: "100%", padding: "6px 8px", borderRadius: "6px",
  backgroundColor: "#fff7ed", border: "1px solid #fdba74",
  color: "#c2410c", fontSize: "12px", fontWeight: "bold",
  cursor: "pointer", textAlign: "center",
};

const subAssignedCell: React.CSSProperties = {
  width: "100%", padding: "4px 6px", borderRadius: "6px",
  backgroundColor: "#faf5ff", border: "1px solid #c4b5fd",
};

const noteCell: React.CSSProperties = {
  backgroundColor: colors.white, padding: "10px 8px",
  fontSize: "13px", color: colors.textMid,
  borderBottom: `1px solid ${colors.border}`,
};

const extraCell: React.CSSProperties = {
  backgroundColor: "#faf5ff", padding: "6px 8px",
  display: "flex", flexDirection: "column", gap: "4px",
  borderBottom: `1px solid ${colors.border}`,
};

const extraSlot: React.CSSProperties = {
  padding: "4px 6px", borderRadius: "6px",
  backgroundColor: "#ede9fe", fontSize: "12px",
};

const addCoverageBtn: React.CSSProperties = {
  padding: "4px 8px", borderRadius: "6px",
  border: "1px dashed #c4b5fd", color: "#7c3aed",
  fontSize: "12px", cursor: "pointer", textAlign: "center",
};

const loadingBox: React.CSSProperties = { padding: "40px", textAlign: "center", color: colors.textMid };

// ─── Modal styles ─────────────────────────────────────────────────────────────

const overlay: React.CSSProperties = {
  position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)",
  display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
};

const modal: React.CSSProperties = {
  backgroundColor: colors.white, borderRadius: "16px",
  padding: "32px", width: "100%", maxWidth: "440px",
  boxShadow: "0 20px 60px rgba(0,0,0,0.15)", position: "relative",
};

const modalClose: React.CSSProperties = {
  position: "absolute", top: "16px", right: "16px",
  background: "none", border: "none", fontSize: "18px", cursor: "pointer", color: colors.textMid,
};

const modalTitle: React.CSSProperties = { fontSize: "18px", fontWeight: "bold", color: colors.textDark, margin: "0 0 4px" };
const modalSub: React.CSSProperties = { fontSize: "13px", color: colors.textMid, margin: "0 0 20px" };

const radioRow: React.CSSProperties = { display: "flex", gap: "20px", marginBottom: "16px" };
const radioLabel: React.CSSProperties = { display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", cursor: "pointer" };

const textArea: React.CSSProperties = {
  width: "100%", boxSizing: "border-box", padding: "10px 12px",
  borderRadius: "8px", border: `1px solid ${colors.border}`,
  fontSize: "14px", fontFamily: fonts.base, resize: "vertical",
  minHeight: "80px", marginBottom: "16px", outline: "none",
};

const primaryBtn: React.CSSProperties = {
  width: "100%", padding: "12px", borderRadius: "10px",
  border: "none", backgroundColor: colors.primary, color: colors.white,
  fontSize: "15px", fontWeight: "bold", fontFamily: fonts.base, cursor: "pointer",
};

const subList: React.CSSProperties = { display: "flex", flexDirection: "column", gap: "8px", maxHeight: "300px", overflowY: "auto" };

const subRow: React.CSSProperties = {
  padding: "12px 16px", borderRadius: "8px",
  border: `1px solid ${colors.border}`, backgroundColor: "#f9fafb",
  cursor: "pointer", textAlign: "left", fontSize: "14px",
  color: colors.textDark, fontFamily: fonts.base,
};

const removeBtn: React.CSSProperties = {
  background: "none", border: "none", cursor: "pointer",
  fontSize: "12px", color: "#9ca3af", padding: "2px 4px",
  borderRadius: "4px", lineHeight: 1,
};

const shiftTimeBtn: React.CSSProperties = {
  background: "none",
  border: "none",
  cursor: "pointer",
  fontSize: "13px",
  color: colors.textDark,
  padding: "2px 4px",
  borderRadius: "4px",
  textDecoration: "underline",
  textDecorationStyle: "dotted",
  textUnderlineOffset: "3px",
};

const fieldLabel: React.CSSProperties = {
  display: "block", fontSize: "13px", fontWeight: "bold",
  color: colors.textDark, marginBottom: "6px",
};

const fieldInput: React.CSSProperties = {
  width: "100%", boxSizing: "border-box", padding: "10px 12px",
  borderRadius: "8px", border: `1px solid ${colors.border}`,
  fontSize: "15px", fontFamily: fonts.base, outline: "none",
};
