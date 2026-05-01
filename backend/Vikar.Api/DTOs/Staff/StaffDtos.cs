namespace Vikar.Api.DTOs.Staff;

public class UpdateBaseHoursDto
{
    public string BaseStart { get; set; } = "08:00";
    public string BaseEnd { get; set; } = "16:00"; 
}

public class UpdateShiftHoursDto
{
    public string Start { get; set; } = ""; 
    public string End { get; set; } = ""; 
    public bool ApplyToFuture { get; set; } = false;
    public string WeekStart { get; set; } = "";
}
