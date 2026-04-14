export type ShiftSlot = {
  shiftId: number;
  start: string;
  end: string;
  status: string;
  shiftType: string;
  note?: string;
  assignedSub?: {
    assignmentId: number;
    staffId: number;
    name: string;
    status: string;
  };
} | null;

export type StaffRow = {
  id: number;
  name: string;
  weeklyHours: string;
  shifts: {
    monday: ShiftSlot;
    tuesday: ShiftSlot;
    wednesday: ShiftSlot;
    thursday: ShiftSlot;
    friday: ShiftSlot;
  };
};

export type HouseSchedule = {
  id: number;
  name: string;
  area: string;
  hours: string;
  staffCount: number;
  childrenCount: number;
  norm: number;
  isFullyStaffed: boolean;
  staff: StaffRow[];
  notes: {
    monday: string; tuesday: string; wednesday: string; thursday: string; friday: string;
  };
};

export type WeekSchedule = {
  weekStart: string;
  weekLabel: string;
  houses: HouseSchedule[];
};
