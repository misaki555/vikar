namespace Vikar.Api.Models;

public class Availability
{
    public int AvailabilityId {get; set; }
    public int StaffId { get; set; }
    public DateOnly Date { get; set; }
    public AvailabilityStatus Status { get; set; }

    public Staff Staff { get; set; } = null!;
}