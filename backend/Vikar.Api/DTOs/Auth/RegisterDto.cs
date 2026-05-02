using Vikar.Api.Models;

namespace Vikar.Api.DTOs.Auth;

//data admin sends when creating a new user
public class RegisterDto
{
    public string Email { get; set; } = null!;
    public UserRole Role { get; set; }
    public string FirstName { get; set; } = null!;
    public string LastName { get; set; } = null!;
    public int ContractHours { get; set; } = 0;
}
