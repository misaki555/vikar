using Microsoft.AspNetCore.Identity;

namespace Vikar.Api.Models;

// IdentityUser already gives: Id, Email, PasswordHash, UserName — no need to add them
public class User : IdentityUser 
{
    public string? InviteToken { get; set; }
    public DateTime? InviteTokenExpiry { get; set; }
    public bool IsActive { get; set; } = true;

    public Staff? Staff { get; set; }
}
