using Xunit;
using Moq;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Vikar.Api.Controllers;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Auth;
using Vikar.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Data;

namespace Vikar.Api.Tests.Controllers;

public class AuthControllerTests
{
    private Mock<UserManager<User>> GetUserManagerMock()
    {
        var store = new Mock<IUserStore<User>>();
        return new Mock<UserManager<User>>(
            store.Object, null!, null!, null!, null!, null!, null!, null!, null!);
    }

    [Fact]
    public async Task Login_ReturnsUnauthorized_WhenUserDoesNotExist()
    {
        var userManagerMock = GetUserManagerMock();
        userManagerMock
            .Setup(x => x.FindByEmailAsync(It.IsAny<string>()))
            .ReturnsAsync((User?)null);

        var configMock = new Mock<IConfiguration>();
        var emailMock = new Mock<IEmailService>();
        var loggerMock = new Mock<ILogger<AuthController>>();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: "TestDb_1")
            .Options;

        var context = new AppDbContext(options);

        var controller = new AuthController(
            userManagerMock.Object,
            configMock.Object,
            emailMock.Object,
            context,
            loggerMock.Object
        );

        var dto = new LoginDto
        {
            Email = "test@test.com",
            Password = "password1234"
        };

        var result = await controller.Login(dto);

        Assert.IsType<UnauthorizedObjectResult>(result.Result);
    }

    [Fact]
    public async Task Login_ReturnsUnauthorized_WhenPasswordIsWrong()
    {
        var userManagerMock = GetUserManagerMock();

        var user = new User
        {
            Email = "test@test.com",
            IsActive = true
        };

        userManagerMock
            .Setup(x => x.FindByEmailAsync(It.IsAny<string>()))
            .ReturnsAsync(user);

        userManagerMock
            .Setup(x => x.CheckPasswordAsync(user, It.IsAny<string>()))
            .ReturnsAsync(false);

        var configMock = new Mock<IConfiguration>();
        var emailMock = new Mock<IEmailService>();
        var loggerMock = new Mock<ILogger<AuthController>>();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: "TestDb_2")
            .Options;

        var context = new AppDbContext(options);

        var controller = new AuthController(
            userManagerMock.Object,
            configMock.Object,
            emailMock.Object,
            context,
            loggerMock.Object
        );

        var dto = new LoginDto
        {
            Email = "test@test.com",
            Password = "wrongpassword"
        };

        var result = await controller.Login(dto);

        Assert.IsType<UnauthorizedObjectResult>(result.Result);
    }

    [Fact]
    public async Task Login_ReturnsOk_WhenCredentialsAreValid()
    {
        var userManagerMock = GetUserManagerMock();

        var user = new User
        {
            Id = "1",
            Email = "test@test.com",
            IsActive = true
        };

        userManagerMock
            .Setup(x => x.FindByEmailAsync(It.IsAny<string>()))
            .ReturnsAsync(user);

        userManagerMock
            .Setup(x => x.CheckPasswordAsync(user, It.IsAny<string>()))
            .ReturnsAsync(true);

        userManagerMock
            .Setup(x => x.GetRolesAsync(user))
            .ReturnsAsync(new List<string> { "Admin" });

        var configMock = new Mock<IConfiguration>();
        configMock.Setup(x => x["Jwt:Secret"]).Returns("supersecretkeysupersecretkey1234");
        configMock.Setup(x => x["Jwt:Issuer"]).Returns("test");
        configMock.Setup(x => x["Jwt:Audience"]).Returns("test");

        var emailMock = new Mock<IEmailService>();
        var loggerMock = new Mock<ILogger<AuthController>>();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: "TestDb_3")
            .Options;

        var context = new AppDbContext(options);

        var controller = new AuthController(
            userManagerMock.Object,
            configMock.Object,
            emailMock.Object,
            context,
            loggerMock.Object
        );

        var dto = new LoginDto
        {
            Email = "test@test.com",
            Password = "correct12"
        };

        var result = await controller.Login(dto);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        Assert.NotNull(okResult.Value);
    }
}
