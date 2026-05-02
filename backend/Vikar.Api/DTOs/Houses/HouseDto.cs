namespace Vikar.Api.DTOs.Houses;

public class HouseDto
{
    public int HouseId { get; set; }
    public string HouseName { get; set; } = null!;
    public string Area { get; set; } = null!;
    public int Children { get; set; }
    public int Norm { get; set; }
    public List<OpenHoursDto> WorkingHours { get; set; } = new();
}
