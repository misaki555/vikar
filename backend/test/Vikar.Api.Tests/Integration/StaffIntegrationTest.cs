using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Xunit;
using System.Net.Http.Json;

namespace Vikar.Api.Tests.Integration;

public class StaffIntegrationTests : IClassFixture<WebAppFactoryTest>
{
    private readonly HttpClient _client;

    public StaffIntegrationTests(WebAppFactoryTest factory)
    {
        _client = factory.CreateClient();
    }

    private string GenerateToken(string role)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes("CHANGE_ME_USE_ENV_VAR_minimum_32_characters_long"));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, "test-user-id"),
            new Claim(ClaimTypes.Email, "test@test.com"),
            new Claim(ClaimTypes.Role, role),
        };

        var token = new JwtSecurityToken(
            issuer: "VikarMatch",
            audience: "VikarMatch",
            claims: claims,
            expires: DateTime.UtcNow.AddHours(1),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    // ── PATCH /staff/{id}/base-hours ───────────────────────────────────────────

    [Fact]
    public async Task UpdateBaseHours_ReturnsUnauthorized_WhenNoToken()
    {
        _client.DefaultRequestHeaders.Authorization = null;

        var response = await _client.PatchAsJsonAsync("/staff/1/base-hours", new
        {
            baseStart = "08:00",
            baseEnd = "16:00"
        });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBaseHours_ReturnsForbidden_WhenStaffRole()
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", GenerateToken("Staff"));

        var response = await _client.PatchAsJsonAsync("/staff/1/base-hours", new
        {
            baseStart = "08:00",
            baseEnd = "16:00"
        });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBaseHours_ReturnsForbidden_WhenSubstituteRole()
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", GenerateToken("Substitute"));

        var response = await _client.PatchAsJsonAsync("/staff/1/base-hours", new
        {
            baseStart = "08:00",
            baseEnd = "16:00"
        });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBaseHours_ReturnsNotFound_WhenSupervisorButStaffDoesNotExist()
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", GenerateToken("Supervisor"));

        var response = await _client.PatchAsJsonAsync("/staff/99999/base-hours", new
        {
            baseStart = "08:00",
            baseEnd = "16:00"
        });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBaseHours_ReturnsBadRequest_WhenTimeInvalid()
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", GenerateToken("Supervisor"));

        var response = await _client.PatchAsJsonAsync("/staff/1/base-hours", new
        {
            baseStart = "bad",
            baseEnd = "also-bad"
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    // ── PATCH /staff/shifts/{shiftId}/hours ────────────────────────────────────

    [Fact]
    public async Task UpdateShiftHours_ReturnsUnauthorized_WhenNoToken()
    {
        _client.DefaultRequestHeaders.Authorization = null;

        var response = await _client.PatchAsJsonAsync("/staff/shifts/1/hours", new
        {
            start = "08:00",
            end = "16:00",
            applyToFuture = false
        });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task UpdateShiftHours_ReturnsForbidden_WhenStaffRole()
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", GenerateToken("Staff"));

        var response = await _client.PatchAsJsonAsync("/staff/shifts/1/hours", new
        {
            start = "08:00",
            end = "16:00",
            applyToFuture = false
        });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task UpdateShiftHours_ReturnsBadRequest_WhenEndBeforeStart()
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", GenerateToken("Supervisor"));

        var response = await _client.PatchAsJsonAsync("/staff/shifts/1/hours", new
        {
            start = "16:00",
            end = "08:00",
            applyToFuture = false
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task UpdateShiftHours_ReturnsNotFound_WhenShiftDoesNotExist()
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", GenerateToken("Supervisor"));

        var response = await _client.PatchAsJsonAsync("/staff/shifts/99999/hours", new
        {
            start = "08:00",
            end = "16:00",
            applyToFuture = false
        });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
