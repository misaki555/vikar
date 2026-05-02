namespace Vikar.Api.DTOs.Houses;

public class OpenHoursDto
{
    public string WeekDay { get; set; } = null!;
    public string StartWork { get; set; } = "07:00";
    public string EndWork { get; set; } = "17:00";
    public bool IsOpen { get; set; } = true;
}
