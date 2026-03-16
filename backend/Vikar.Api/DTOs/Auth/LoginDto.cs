namespace Vikar.Api.DTOs.Auth;


//data user sends when logging in

public class LoginDto
{
    public string Email {get; set;} = null!;
    public string Password {get; set;} = null!;

}