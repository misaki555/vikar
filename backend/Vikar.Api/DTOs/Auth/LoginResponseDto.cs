namespace Vikar.Api.DTOs.Auth;

//data  server returns after successful login

public class LoginResponseDto
{
    public string Token { get; set; }
    public string Email { get; set; } = null!;
    public string Role { get; set; } = null!;
}