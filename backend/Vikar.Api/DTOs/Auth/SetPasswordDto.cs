namespace Vikar.Api.DTOs.Auth;

public class SetPasswordDto
{
    public string Token { get; set; } = null!;
    public string Password { get; set; } = null!;
}
