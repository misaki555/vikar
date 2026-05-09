using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Auth;
using Vikar.Api.Services;
using Vikar.Api.Data;

namespace Vikar.Api.Controllers;

[ApiController]
[Route("auth")]
public class AuthController : ControllerBase
{
    private readonly UserManager<User> _userManager;
    private readonly IConfiguration _configuration;
    private readonly IEmailService _emailService;
    private readonly AppDbContext _context;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        UserManager<User> userManager,
        IConfiguration configuration,
        IEmailService emailService,
        AppDbContext context,
        ILogger<AuthController> logger)
    {
        _userManager = userManager;
        _configuration = configuration;
        _emailService = emailService;
        _context = context;
        _logger = logger;
    }

    // POST /auth/login
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponseDto>> Login(LoginDto dto)
    {
        // 1. Find user by email
        var user = await _userManager.FindByEmailAsync(dto.Email);
        if (user == null || !user.IsActive)
            return Unauthorized("Invalid credentials");

        // 2. Check password
        var passwordValid = await _userManager.CheckPasswordAsync(user, dto.Password);
        if (!passwordValid)
            return Unauthorized("Invalid credentials");

        // 3. Get user role
        var roles = await _userManager.GetRolesAsync(user);
        var role = roles.FirstOrDefault() ?? "Unknown";

        // 4. Generate JWT
        var token = GenerateJwtToken(user, role);

        return Ok(new LoginResponseDto
        {
            Token = token,
            Email = user.Email!,
            Role = role
        });
    }

    private string GenerateJwtToken(User user, string role)
    {
        var secret = _configuration["Jwt__Secret"] ?? _configuration["Jwt:Secret"];
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ClaimTypes.Email, user.Email!),
            new Claim(ClaimTypes.Role, role)
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt__Issuer"] ?? _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt__Audience"] ?? _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

 
// POST /auth/register
[HttpPost("register")]
[Authorize(Roles = "Admin")] //only admin can call this
public async Task<ActionResult> Register(RegisterDto dto)
{
    // 1. Check if email already exists
    var existing = await _userManager.FindByEmailAsync(dto.Email);
    if (existing != null)
        return BadRequest("User with this email already exists");

    // 2. Generate invite token
    var inviteToken = Guid.NewGuid().ToString();

    // 3. Create user
    var user = new User
    {
        UserName = dto.Email,
        Email = dto.Email,
        IsActive = false,
        InviteToken = inviteToken,
        InviteTokenExpiry = DateTime.UtcNow.AddHours(48)
    };

    var result = await _userManager.CreateAsync(user);
    if (!result.Succeeded)
        return BadRequest(result.Errors);

    
    var roleResult = await _userManager.AddToRoleAsync(user, dto.Role.ToString());
    if (!roleResult.Succeeded)
        return BadRequest(roleResult.Errors);

    // 4. Create Staff record
    _context.Staff.Add(new Staff
    {
        UserId = user.Id,
        FirstName = dto.FirstName,
        LastName = dto.LastName,
        ContractHours = dto.ContractHours
    });
    await _context.SaveChangesAsync();

    var baseUrl = _configuration["FrontendBaseUrl"] ?? "http://localhost:5173";
    var inviteLink = $"{baseUrl}/set-password?token={inviteToken}";

    _logger.LogInformation(">>> INVITE LINK for {Email}: {Link}", dto.Email, inviteLink);

    var isDevelopment = _configuration["ASPNETCORE_ENVIRONMENT"] == "Development";
    if (!isDevelopment)
    {
        try
        {
            await _emailService.SendEmailAsync(
                dto.Email,
                "Invitation til Vikar System",
                $@"
                <p>Hej</p>
                <p>Du er blevet inviteret til Vikar System som <strong>{dto.Role}</strong>.</p>
                <p>Klik på linket her for at oprette dit password:</p>
                <p><a href='{inviteLink}'>Opret password</a></p>
                <p>Linket udløber om 48 timer.</p>"
            );
        }
        catch (Exception ex)
        {
            _logger.LogWarning("Email sending failed: {Message}", ex.Message);
        }
    }
 

    // 5. Return invite token
    return Ok(new { message = "Invitation sendt til email." });
}

// POST /auth/set-password
[HttpPost("set-password")]
public async Task<ActionResult> SetPassword(SetPasswordDto dto)
{
    // 1. Find user by invite token
    var user = _userManager.Users
        .FirstOrDefault(u => u.InviteToken == dto.Token);

    if (user == null)
        return BadRequest("Invalid token");

    // 2. Check token not expired
    if (user.InviteTokenExpiry < DateTime.UtcNow)
        return BadRequest("Token has expired");

    // 3. Set password
    var token = await _userManager.GeneratePasswordResetTokenAsync(user);
    var result = await _userManager.ResetPasswordAsync(user, token, dto.Password);

    if (!result.Succeeded)
        return BadRequest(result.Errors);

    // 4. Clear invite token so it can't be used again
    user.InviteToken = null;
    user.InviteTokenExpiry = null;
    user.IsActive = true;
    await _userManager.UpdateAsync(user);

    return Ok("Password set successfully. You can now log in.");
}

}
