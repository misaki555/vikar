namespace Vikar.Api.DTOs.Shifts;

public class CreateShiftDto
{
    public int HouseId { get; set; }
    public int StaffId { get; set; }
    public string Date { get; set; } = ""; // "2026-04-20"
    public string Start { get; set; } = ""; // "08:00"
    public string End { get; set; } = ""; // "16:00"
}

public class GenerateWeekDto
{
    public string WeekStart { get; set; } = ""; // "2026-04-20"
}
