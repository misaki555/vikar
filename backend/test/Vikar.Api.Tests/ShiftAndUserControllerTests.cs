using Xunit;
using Moq;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Controllers;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Shifts;
using Vikar.Api.DTOs.Users;

namespace Vikar.Api.Tests.Controllers;

// ─── ShiftController ─────────────────────────────────────────────────────────

public class ShiftControllerTests
{
    private AppDbContext GetDb(string name)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(name)
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task CreateShift_ReturnsBadRequest_WhenDateInvalid()
    {
        var db = GetDb("Shift_Create_BadDate");
        var controller = new ShiftController(db);

        var result = await controller.CreateShift(new CreateShiftDto
        {
            HouseId = 1,
            StaffId = 1,
            Date = "bad",
            Start = "08:00",
            End = "16:00"
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task CreateShift_ReturnsNotFound_WhenStaffMissing()
    {
        var db = GetDb("Shift_Create_NoStaff");
        var house = new House { HouseName = "H", Area = "A", Children = 5, Norm = 4 };
        db.Houses.Add(house);
        await db.SaveChangesAsync();

        var controller = new ShiftController(db);
        var result = await controller.CreateShift(new CreateShiftDto
        {
            HouseId = house.HouseId,
            StaffId = 999,
            Date = "2026-04-21",
            Start = "08:00",
            End = "16:00"
        });

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task CreateShift_ReturnsNotFound_WhenHouseMissing()
    {
        var db = GetDb("Shift_Create_NoHouse");
        var staff = new Staff { UserId = "u1", FirstName = "A", LastName = "B", ContractHours = 37 };
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        var controller = new ShiftController(db);
        var result = await controller.CreateShift(new CreateShiftDto
        {
            HouseId = 999,
            StaffId = staff.StaffId,
            Date = "2026-04-21",
            Start = "08:00",
            End = "16:00"
        });

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task CreateShift_ReturnsConflict_WhenShiftAlreadyExists()
    {
        var db = GetDb("Shift_Create_Conflict");

        var house = new House { HouseName = "H", Area = "A", Children = 5, Norm = 4 };
        var staff = new Staff { UserId = "u1", FirstName = "A", LastName = "B", ContractHours = 37 };
        db.Houses.Add(house);
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        db.Shifts.Add(new Shift
        {
            HouseId = house.HouseId,
            ShiftOwnerId = staff.StaffId,
            Date = new DateOnly(2026, 4, 21),
            StartWork = new TimeOnly(8, 0),
            EndWork = new TimeOnly(16, 0),
            Status = ShiftStatus.Open,
            ShiftType = ShiftType.Normal,
        });
        await db.SaveChangesAsync();

        var controller = new ShiftController(db);
        var result = await controller.CreateShift(new CreateShiftDto
        {
            HouseId = house.HouseId,
            StaffId = staff.StaffId,
            Date = "2026-04-21",
            Start = "08:00",
            End = "16:00"
        });

        Assert.IsType<ConflictObjectResult>(result);
    }

    [Fact]
    public async Task CreateShift_ReturnsOk_WhenValid()
    {
        var db = GetDb("Shift_Create_Ok");

        var house = new House { HouseName = "H", Area = "A", Children = 5, Norm = 4 };
        var staff = new Staff { UserId = "u1", FirstName = "A", LastName = "B", ContractHours = 37 };
        db.Houses.Add(house);
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        var controller = new ShiftController(db);
        var result = await controller.CreateShift(new CreateShiftDto
        {
            HouseId = house.HouseId,
            StaffId = staff.StaffId,
            Date = "2026-04-21",
            Start = "08:00",
            End = "16:00"
        });

        Assert.IsType<OkObjectResult>(result);
        Assert.Equal(1, db.Shifts.Count());
    }

    [Fact]
    public async Task GenerateWeek_ReturnsBadRequest_WhenWeekStartInvalid()
    {
        var db = GetDb("Shift_Generate_BadDate");
        var controller = new ShiftController(db);

        var result = await controller.GenerateWeek(new GenerateWeekDto { WeekStart = "bad" });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task GenerateWeek_CreatesShiftsForAllStaff()
    {
        var db = GetDb("Shift_Generate_Ok");

        var house = new House { HouseName = "H", Area = "A", Children = 5, Norm = 4 };
        db.Houses.Add(house);
        await db.SaveChangesAsync();

        db.Staff.AddRange(
            new Staff { UserId = "u1", FirstName = "A", LastName = "A", ContractHours = 37, HouseId = house.HouseId },
            new Staff { UserId = "u2", FirstName = "B", LastName = "B", ContractHours = 37, HouseId = house.HouseId }
        );
        await db.SaveChangesAsync();

        var controller = new ShiftController(db);
        var result = await controller.GenerateWeek(new GenerateWeekDto { WeekStart = "2026-04-20" });

        var ok = Assert.IsType<OkObjectResult>(result);
        // 2 staff × 5 days = 10 shifts
        Assert.Equal(10, db.Shifts.Count());
    }

    [Fact]
    public async Task GenerateWeek_SkipsExistingShifts()
    {
        var db = GetDb("Shift_Generate_Skip");

        var house = new House { HouseName = "H", Area = "A", Children = 5, Norm = 4 };
        db.Houses.Add(house);
        await db.SaveChangesAsync();

        var staff = new Staff { UserId = "u1", FirstName = "A", LastName = "A", ContractHours = 37, HouseId = house.HouseId };
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        // Pre-create Monday shift
        db.Shifts.Add(new Shift
        {
            HouseId = house.HouseId,
            ShiftOwnerId = staff.StaffId,
            Date = new DateOnly(2026, 4, 20),
            StartWork = new TimeOnly(8, 0),
            EndWork = new TimeOnly(16, 0),
            Status = ShiftStatus.Open,
            ShiftType = ShiftType.Normal,
        });
        await db.SaveChangesAsync();

        var controller = new ShiftController(db);
        await controller.GenerateWeek(new GenerateWeekDto { WeekStart = "2026-04-20" });

        // 1 existing + 4 new = 5
        Assert.Equal(5, db.Shifts.Count());
    }

    [Fact]
    public async Task DeleteShift_ReturnsNotFound_WhenShiftMissing()
    {
        var db = GetDb("Shift_Delete_NotFound");
        var controller = new ShiftController(db);

        var result = await controller.DeleteShift(999);

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task DeleteShift_RemovesShift_WhenFound()
    {
        var db = GetDb("Shift_Delete_Ok");

        var house = new House { HouseName = "H", Area = "A", Children = 5, Norm = 4 };
        var staff = new Staff { UserId = "u1", FirstName = "A", LastName = "B", ContractHours = 37 };
        db.Houses.Add(house);
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        var shift = new Shift
        {
            HouseId = house.HouseId,
            ShiftOwnerId = staff.StaffId,
            Date = new DateOnly(2026, 4, 21),
            StartWork = new TimeOnly(8, 0),
            EndWork = new TimeOnly(16, 0),
            Status = ShiftStatus.Open,
            ShiftType = ShiftType.Normal,
        };
        db.Shifts.Add(shift);
        await db.SaveChangesAsync();

        var controller = new ShiftController(db);
        var result = await controller.DeleteShift(shift.ShiftId);

        Assert.IsType<OkObjectResult>(result);
        Assert.Equal(0, db.Shifts.Count());
    }
}

// ─── UsersController ─────────────────────────────────────────────────────────

public class UsersControllerTests
{
    private Mock<UserManager<User>> GetUserManagerMock()
    {
        var store = new Mock<IUserStore<User>>();
        return new Mock<UserManager<User>>(
            store.Object, null!, null!, null!, null!, null!, null!, null!, null!);
    }

    private AppDbContext GetDb(string name)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(name)
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task Update_ReturnsNotFound_WhenUserDoesNotExist()
    {
        var userManagerMock = GetUserManagerMock();
        userManagerMock
            .Setup(x => x.FindByIdAsync(It.IsAny<string>()))
            .ReturnsAsync((User?)null);

        var db = GetDb("Users_Update_NoUser");
        var controller = new UsersController(userManagerMock.Object, db);

        var result = await controller.Update("missing-id", new UpdateUserDto
        {
            FirstName = "New",
            LastName = "Name"
        });

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Update_ReturnsNotFound_WhenStaffRecordMissing()
    {
        var userManagerMock = GetUserManagerMock();
        var user = new User { Id = "u1", Email = "a@b.com", IsActive = true };
        userManagerMock
            .Setup(x => x.FindByIdAsync("u1"))
            .ReturnsAsync(user);

        var db = GetDb("Users_Update_NoStaff");
        var controller = new UsersController(userManagerMock.Object, db);

        var result = await controller.Update("u1", new UpdateUserDto
        {
            FirstName = "New",
            LastName = "Name"
        });

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task Update_UpdatesStaffRecord_WhenValid()
    {
        var userManagerMock = GetUserManagerMock();
        var user = new User { Id = "u1", Email = "a@b.com", IsActive = true };
        userManagerMock
            .Setup(x => x.FindByIdAsync("u1"))
            .ReturnsAsync(user);

        var db = GetDb("Users_Update_Ok");
        db.Staff.Add(new Staff { UserId = "u1", FirstName = "Old", LastName = "Name", ContractHours = 37 });
        await db.SaveChangesAsync();

        var controller = new UsersController(userManagerMock.Object, db);
        var result = await controller.Update("u1", new UpdateUserDto
        {
            FirstName = "New",
            LastName = "Updated"
        });

        Assert.IsType<NoContentResult>(result);
        var staff = db.Staff.First(s => s.UserId == "u1");
        Assert.Equal("New", staff.FirstName);
        Assert.Equal("Updated", staff.LastName);
    }

    [Fact]
    public async Task Delete_ReturnsNotFound_WhenUserDoesNotExist()
    {
        var userManagerMock = GetUserManagerMock();
        userManagerMock
            .Setup(x => x.FindByIdAsync(It.IsAny<string>()))
            .ReturnsAsync((User?)null);

        var db = GetDb("Users_Delete_NotFound");
        var controller = new UsersController(userManagerMock.Object, db);

        var result = await controller.Delete("missing");

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Delete_RemovesUserAndStaff_WhenFound()
    {
        var userManagerMock = GetUserManagerMock();
        var user = new User { Id = "u1", Email = "a@b.com", IsActive = true };
        userManagerMock
            .Setup(x => x.FindByIdAsync("u1"))
            .ReturnsAsync(user);
        userManagerMock
            .Setup(x => x.DeleteAsync(user))
            .ReturnsAsync(IdentityResult.Success);

        var db = GetDb("Users_Delete_Ok");
        db.Staff.Add(new Staff { UserId = "u1", FirstName = "A", LastName = "B", ContractHours = 37 });
        await db.SaveChangesAsync();

        var controller = new UsersController(userManagerMock.Object, db);
        var result = await controller.Delete("u1");

        Assert.IsType<NoContentResult>(result);
        Assert.Equal(0, db.Staff.Count());
    }
}
