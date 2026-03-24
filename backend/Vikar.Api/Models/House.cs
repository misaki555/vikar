namespace Vikar.Api.Models;

public class House
{
    public int HouseId { get; set; } 
    public string HouseName { get; set; } = null!;
    public string Area { get; set; } = null!; 
    public int Children { get; set; }
    public int Norm { get; set; }

    public ICollection<Staff> StaffMembers { get; set; } = new List<Staff>();
    public ICollection<WorkingHour> WorkingHours { get; set; } = new List<WorkingHour>();
    public ICollection<Shift> Shifts { get; set; } = new List<Shift>();

}