using Vikar.Api.Models;

namespace Vikar.Api.DTOs.Houses;
public class CreateHouseDto
{
    public string HouseName { get; set; } = null!;
    public string Area { get; set; } = null!;
    public int Children { get; set; }
    public int Norm { get; set; }
    public List<OpenHoursDto> WorkingHours { get; set; } = new();
}