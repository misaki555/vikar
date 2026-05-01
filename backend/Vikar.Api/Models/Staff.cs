using System.Net.NetworkInformation;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Net.Http.Headers;

namespace Vikar.Api.Models;

public class Staff
{
    public int StaffId {get; set; }
    public string UserId { get; set; } = null!;
    public string FirstName { get; set; } = null!;
    public string LastName { get; set; } = null!;
    public int ContractHours {get; set; }
    public int? HouseId { get; set; }

    public TimeOnly BaseStartWork { get; set; } = new TimeOnly(8, 0);
    public TimeOnly BaseEndWork { get; set; } = new TimeOnly(16, 0);

    public User User { get; set; } = null!;
    public House? House { get; set; }

    public ICollection<Availability> Availabilities { get; set; } = new List<Availability>();
    public ICollection<Absence> Absences { get; set; } = new List<Absence>();
    public ICollection<Assignment> Assignments {get; set; } = new List<Assignment>();
    public ICollection<Shift> OwnedShifts { get; set; } = new List<Shift>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}
