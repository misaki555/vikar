namespace Vikar.Api.DTOs.Schedule;

public class WeekScheduleDto
{
    public string WeekStart { get; set; } = "";
    public string WeekLabel { get; set; } = "";
    public List<HouseScheduleDto> Houses { get; set; } = [];
}

public class HouseScheduleDto
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Area { get; set; } = "";
    public string Hours { get; set; } = "";
    public int StaffCount { get; set; }
    public int ChildrenCount { get; set; }
    public int Norm { get; set; }
    public string StaffingStatus { get; set; } = "";
    public int RequiredStaff { get; set; }
    public List<StaffRowDto> Staff { get; set; } = [];
    public NotesDaysDto Notes { get; set; } = new();
    public Dictionary<string, List<ExtraCoverageSlotDto>> ExtraCoverage { get; set; } = new()
    {
        ["monday"] = [],
        ["tuesday"] = [],
        ["wednesday"] = [],
        ["thursday"] = [],
        ["friday"] = [],
    };
}

public class StaffRowDto
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string WeeklyHours { get; set; } = "";
    public ShiftDaysDto Shifts { get; set; } = new();
}

public class ShiftDaysDto
{
    public ShiftSlotDto? Monday { get; set; }
    public ShiftSlotDto? Tuesday { get; set; }
    public ShiftSlotDto? Wednesday { get; set; }
    public ShiftSlotDto? Thursday { get; set; }
    public ShiftSlotDto? Friday { get; set; }
}

public class ShiftSlotDto
{
    public int ShiftId { get; set; }
    public string Start { get; set; } = "";
    public string End { get; set; } = "";
    public string Status { get; set; } = "";
    public string ShiftType { get; set; } = "";
    public string? Note { get; set; }
    public bool HasAbsence { get; set; }
    public int? AbsenceId { get; set; }
    public AssignedSubDto? AssignedSub { get; set; }
}

public class AssignedSubDto
{
    public int AssignmentId { get; set; }
    public int StaffId { get; set; }
    public string Name { get; set; } = "";
    public string Status { get; set; } = "";
}

public class ExtraCoverageSlotDto
{
    public int ShiftId { get; set; }
    public string Start { get; set; } = "";
    public string End { get; set; } = "";
    public AssignedSubDto? AssignedSub { get; set; }
}

public class NotesDaysDto
{
    public string Monday { get; set; } = "";
    public string Tuesday { get; set; } = "";
    public string Wednesday { get; set; } = "";
    public string Thursday { get; set; } = "";
    public string Friday { get; set; } = "";
}

public class AssignSubstituteDto
{
    public int ShiftId { get; set; }
    public int SubstituteId { get; set; }
}

public class CreateExtraCoverageDto
{
    public int HouseId { get; set; }
    public string Date { get; set; } = "";
    public string Start { get; set; } = "08:00";
    public string End { get; set; } = "16:00";
    public int SubstituteId { get; set; }
}
