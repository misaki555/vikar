namespace Vikar.Api.Models;

public class Assignment
{
    public int AssignmentId { get; set; }
    public int ShiftId { get; set; }
    public int StaffId { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public AssignmentStatus Status { get; set; }
    public bool IsLocked { get; set; }
    public bool IsVisit { get; set; }

    public Shift Shift { get; set;} = null!;
    public Staff Staff { get; set; } = null!;

}