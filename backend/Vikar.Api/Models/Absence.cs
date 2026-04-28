namespace Vikar.Api.Models;

public class Absence
{
    public int AbsenceId { get; set; }
    public int StaffId { get; set; }
    public int? ReceivedBy { get; set; }
    public AbsenceReason Reason { get; set; }
    public DateOnly FirstAbsenceDate { get; set; }
    public DateOnly? LastAbsenceDate { get; set; } 
    public string? Comment { get; set; }

    public AbsenceStatus Status { get; set; } = AbsenceStatus.Pending;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ReviewedAt { get; set; }

    public Staff Staff { get; set; } = null!;
    public Staff? ReceivedByStaff { get; set; }
}