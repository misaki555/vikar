using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Xunit;

namespace Vikar.Api.Tests.Integration;

public class AbsenceIntegrationTests : IClassFixture<WebAppFactoryTest>
{
    private readonly HttpClient _client;

    public AbsenceIntegrationTests(WebAppFactoryTest factory)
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

    [Fact]
    public async Task GetPendingAbsences_ReturnsUnauthorized_WhenNoToken()
    {
        var response = await _client.GetAsync("/absences/pending");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task GetPendingAbsences_ReturnsForbidden_WhenWrongRole()
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", GenerateToken("Staff"));

        var response = await _client.GetAsync("/absences/pending");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task GetPendingAbsences_ReturnsOk_WhenSupervisor()
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", GenerateToken("Supervisor"));

        var response = await _client.GetAsync("/absences/pending");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
