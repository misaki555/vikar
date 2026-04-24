export type ShiftSlot = {
  shiftId: number;
  start: string;
  end: string;
  status: string;
  shiftType: string;
  note?: string;
  hasAbsence: boolean;
  absenceId?: number;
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

export type ExtraCoverageSlot = {
  shiftId: number;
  start: string;
  end: string;
  assignedSub?: {
    assignmentId: number;
    staffId: number;
    name: string;
    status: string;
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
  staffingStatus: "green" | "orange" | "red";
  requiredStaff: number;
  staff: StaffRow[];
  notes: {
    monday: string; tuesday: string; wednesday: string; thursday: string; friday: string;
  };
  extraCoverage: {
    monday: ExtraCoverageSlot[];
    tuesday: ExtraCoverageSlot[];
    wednesday: ExtraCoverageSlot[];
    thursday: ExtraCoverageSlot[];
    friday: ExtraCoverageSlot[];
  };
};

export type WeekSchedule = {
  weekStart: string;
  weekLabel: string;
  houses: HouseSchedule[];
};

export type AvailableSub = {
  staffId: number;
  name: string;
};
