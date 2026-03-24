namespace Vikar.Api.Models;

public class WorkingHour
{
    public int HoursId { get; set; }
    public int HouseId { get; set; }
    public WeekDay WeekDay { get; set; }
    public TimeOnly StartWork { get; set; }
    public TimeOnly EndWork { get; set; }
    public bool IsOpen { get; set; }

    public House House { get; set; } = null!;

}