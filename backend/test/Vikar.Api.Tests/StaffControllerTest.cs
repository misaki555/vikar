using Xunit;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Controllers;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Staff;

namespace Vikar.Api.Tests.Controllers;

public class StaffControllerTests
{
    private AppDbContext GetDb(string name)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(name)
            .Options;
        return new AppDbContext(options);
    }

    // ── UpdateBaseHours ────────────────────────────────────────────────────────

    [Fact]
    public async Task UpdateBaseHours_ReturnsBadRequest_WhenTimeInvalid()
    {
        var db = GetDb("Staff_BaseHours_BadTime");
        var controller = new StaffController(db);

        var result = await controller.UpdateBaseHours(1, new UpdateBaseHoursDto
        {
            BaseStart = "bad",
            BaseEnd = "also-bad"
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task UpdateBaseHours_ReturnsNotFound_WhenStaffDoesNotExist()
    {
        var db = GetDb("Staff_BaseHours_NotFound");
        var controller = new StaffController(db);

        var result = await controller.UpdateBaseHours(999, new UpdateBaseHoursDto
        {
            BaseStart = "08:00",
            BaseEnd = "16:00"
        });

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task UpdateBaseHours_ReturnsOk_AndUpdatesStaff()
    {
        var db = GetDb("Staff_BaseHours_Ok");

        var staff = new Staff { UserId = "u1", FirstName = "Bo", LastName = "B", ContractHours = 37 };
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        var controller = new StaffController(db);

        var result = await controller.UpdateBaseHours(staff.StaffId, new UpdateBaseHoursDto
        {
            BaseStart = "07:00",
            BaseEnd = "15:00"
        });

        Assert.IsType<OkObjectResult>(result);

        var updated = await db.Staff.FindAsync(staff.StaffId);
        Assert.Equal(new TimeOnly(7, 0), updated!.BaseStartWork);
        Assert.Equal(new TimeOnly(15, 0), updated.BaseEndWork);
    }

    // ── UpdateShiftHours ───────────────────────────────────────────────────────

    [Fact]
    public async Task UpdateShiftHours_ReturnsBadRequest_WhenTimeInvalid()
    {
        var db = GetDb("Staff_ShiftHours_BadTime");
        var controller = new StaffController(db);

        var result = await controller.UpdateShiftHours(1, new UpdateShiftHoursDto
        {
            Start = "bad",
            End = "also-bad"
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task UpdateShiftHours_ReturnsBadRequest_WhenEndBeforeStart()
    {
        var db = GetDb("Staff_ShiftHours_EndBeforeStart");
        var controller = new StaffController(db);

        var result = await controller.UpdateShiftHours(1, new UpdateShiftHoursDto
        {
            Start = "16:00",
            End = "08:00"
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task UpdateShiftHours_ReturnsNotFound_WhenShiftDoesNotExist()
    {
        var db = GetDb("Staff_ShiftHours_NotFound");
        var controller = new StaffController(db);

        var result = await controller.UpdateShiftHours(999, new UpdateShiftHoursDto
        {
            Start = "08:00",
            End = "16:00"
        });

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task UpdateShiftHours_ReturnsOk_AndUpdatesShift()
    {
        var db = GetDb("Staff_ShiftHours_Ok");

        var staff = new Staff { UserId = "u1", FirstName = "Bo", LastName = "B", ContractHours = 37 };
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        var shift = new Shift
        {
            ShiftOwnerId = staff.StaffId,
            Date = new DateOnly(2026, 6, 1),
            StartWork = new TimeOnly(8, 0),
            EndWork = new TimeOnly(16, 0),
            ManualOverride = false,
            Status = ShiftStatus.Open
        };
        db.Shifts.Add(shift);
        await db.SaveChangesAsync();

        var controller = new StaffController(db);

        var result = await controller.UpdateShiftHours(shift.ShiftId, new UpdateShiftHoursDto
        {
            Start = "07:00",
            End = "15:00",
            ApplyToFuture = false
        });

        Assert.IsType<OkObjectResult>(result);

        var updated = await db.Shifts.FindAsync(shift.ShiftId);
        Assert.Equal(new TimeOnly(7, 0), updated!.StartWork);
        Assert.Equal(new TimeOnly(15, 0), updated.EndWork);
        Assert.True(updated.ManualOverride);
    }

    [Fact]
    public async Task UpdateShiftHours_ApplyToFuture_UpdatesFutureShifts()
    {
        var db = GetDb("Staff_ShiftHours_ApplyFuture");

        var staff = new Staff { UserId = "u1", FirstName = "Bo", LastName = "B", ContractHours = 37 };
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        // Current shift
        var shift = new Shift
        {
            ShiftOwnerId = staff.StaffId,
            Date = new DateOnly(2026, 6, 1),
            StartWork = new TimeOnly(8, 0),
            EndWork = new TimeOnly(16, 0),
            ManualOverride = false,
            Status = ShiftStatus.Open
        };

        // Future shift med samme tider — skal opdateres
        var futureShift = new Shift
        {
            ShiftOwnerId = staff.StaffId,
            Date = new DateOnly(2026, 6, 10),
            StartWork = new TimeOnly(8, 0),
            EndWork = new TimeOnly(16, 0),
            ManualOverride = false,
            Status = ShiftStatus.Open
        };

        // Future shift med andre tider — må IKKE opdateres
        var untouchedShift = new Shift
        {
            ShiftOwnerId = staff.StaffId,
            Date = new DateOnly(2026, 6, 15),
            StartWork = new TimeOnly(9, 0),
            EndWork = new TimeOnly(17, 0),
            ManualOverride = false,
            Status = ShiftStatus.Open
        };

        db.Shifts.AddRange(shift, futureShift, untouchedShift);
        await db.SaveChangesAsync();

        var controller = new StaffController(db);

        var result = await controller.UpdateShiftHours(shift.ShiftId, new UpdateShiftHoursDto
        {
            Start = "07:00",
            End = "15:00",
            ApplyToFuture = true
        });

        Assert.IsType<OkObjectResult>(result);

        // futureShift skal være opdateret
        var updatedFuture = await db.Shifts.FindAsync(futureShift.ShiftId);
        Assert.Equal(new TimeOnly(7, 0), updatedFuture!.StartWork);

        // untouchedShift skal IKKE være ændret
        var untouched = await db.Shifts.FindAsync(untouchedShift.ShiftId);
        Assert.Equal(new TimeOnly(9, 0), untouched!.StartWork);

        // Staff base hours skal også være opdateret
        var updatedStaff = await db.Staff.FindAsync(staff.StaffId);
        Assert.Equal(new TimeOnly(7, 0), updatedStaff!.BaseStartWork);
    }
}
