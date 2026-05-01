namespace Vikar.Api.Models;

public class Shift
{
    public int ShiftId { get; set; }
    public int HouseId { get; set; }
    public DateOnly Date { get; set; }
    public TimeOnly StartWork { get; set; }
    public TimeOnly EndWork { get; set; }
    public int ShiftOwnerId { get; set; }
    public ShiftStatus Status {get; set; } 
    public UrgencyLevel Urgency { get; set; }
    public bool UrgencyOverride {get; set; }
    public ShiftType ShiftType { get; set; }
    public int? WorkersCount { get; set; }
    public int? NormCount { get; set; }
    public string? Note { get; set; }

    public bool ManualOverride { get; set; } = false;

    public House House { get; set; } = null!;
    public Staff ShiftOwner { get; set; } = null!;

    public ICollection<Assignment> Assugnments { get; set; } = new List<Assignment>(); 
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();

}
