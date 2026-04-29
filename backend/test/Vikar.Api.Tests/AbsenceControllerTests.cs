using Xunit;
using Moq;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Vikar.Api.Controllers;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Absences;

namespace Vikar.Api.Tests.Controllers;

public class AbsenceControllerTests
{
    private AppDbContext GetDb(string name)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(name)
            .Options;
        return new AppDbContext(options);
    }

    // Sets the logged-in user on the controller
    private static void SetUser(ControllerBase controller, string userId)
    {
        var claims = new[] { new Claim(ClaimTypes.NameIdentifier, userId) };
        var identity = new ClaimsIdentity(claims);
        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(identity)
            }
        };
    }

    // ── CreateAbsence ──────────────────────────────────────────────────────────

    [Fact]
    public async Task CreateAbsence_ReturnsBadRequest_WhenDateInvalid()
    {
        var db = GetDb("Absence_Create_BadDate");
        var controller = new AbsenceController(db);
        SetUser(controller, "user1");

        var result = await controller.CreateAbsence(new CreateAbsenceDto
        {
            StaffId = 1,
            Date = "bad-date"
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task CreateAbsence_ReturnsNotFound_WhenStaffDoesNotExist()
    {
        var db = GetDb("Absence_Create_NoStaff");
        var controller = new AbsenceController(db);
        SetUser(controller, "user1");

        var result = await controller.CreateAbsence(new CreateAbsenceDto
        {
            StaffId = 999,
            Date = "2026-04-21"
        });

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task CreateAbsence_ReturnsBadRequest_WhenReceiverNotFound()
    {
        var db = GetDb("Absence_Create_NoReceiver");

        var staff = new Staff { UserId = "other-user", FirstName = "Bo", LastName = "Bob", ContractHours = 37 };
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        var controller = new AbsenceController(db);
        SetUser(controller, "unknown-user-id"); // no staff record for this user

        var result = await controller.CreateAbsence(new CreateAbsenceDto
        {
            StaffId = staff.StaffId,
            Date = "2026-04-21"
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task CreateAbsence_ReturnsOk_WhenValid()
    {
        var db = GetDb("Absence_Create_Ok");

        var receiver = new Staff { UserId = "supervisor1", FirstName = "Sara", LastName = "S", ContractHours = 37 };
        var staff = new Staff { UserId = "staff1", FirstName = "Bo", LastName = "B", ContractHours = 37 };
        db.Staff.AddRange(receiver, staff);
        await db.SaveChangesAsync();

        var controller = new AbsenceController(db);
        SetUser(controller, "supervisor1");

        var result = await controller.CreateAbsence(new CreateAbsenceDto
        {
            StaffId = staff.StaffId,
            Date = "2026-04-21"
        });

        Assert.IsType<OkObjectResult>(result);
        Assert.Equal(1, db.Absences.Count());
        Assert.Equal(AbsenceStatus.Approved, db.Absences.First().Status);
    }

    [Fact]
    public async Task CreateAbsence_ReturnsConflict_WhenAbsenceAlreadyExists()
    {
        var db = GetDb("Absence_Create_Conflict");

        var receiver = new Staff { UserId = "sup1", FirstName = "S", LastName = "S", ContractHours = 37 };
        var staff = new Staff { UserId = "st1", FirstName = "B", LastName = "B", ContractHours = 37 };
        db.Staff.AddRange(receiver, staff);
        await db.SaveChangesAsync();

        db.Absences.Add(new Absence
        {
            StaffId = staff.StaffId,
            ReceivedBy = receiver.StaffId,
            Reason = AbsenceReason.Sick,
            FirstAbsenceDate = new DateOnly(2026, 4, 21),
            LastAbsenceDate = new DateOnly(2026, 4, 21),
            Status = AbsenceStatus.Approved,
            CreatedAt = DateTime.UtcNow,
        });
        await db.SaveChangesAsync();

        var controller = new AbsenceController(db);
        SetUser(controller, "sup1");

        var result = await controller.CreateAbsence(new CreateAbsenceDto
        {
            StaffId = staff.StaffId,
            Date = "2026-04-21"
        });

        Assert.IsType<ConflictObjectResult>(result);
    }

    // ── DeleteAbsence ──────────────────────────────────────────────────────────

    [Fact]
    public async Task DeleteAbsence_ReturnsNotFound_WhenAbsenceDoesNotExist()
    {
        var db = GetDb("Absence_Delete_NotFound");
        var controller = new AbsenceController(db);

        var result = await controller.DeleteAbsence(999);

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task DeleteAbsence_RemovesAbsence_AndResetsShift()
    {
        var db = GetDb("Absence_Delete_Ok");

        var staff = new Staff { UserId = "u1", FirstName = "A", LastName = "B", ContractHours = 37 };
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        var absence = new Absence
        {
            StaffId = staff.StaffId,
            ReceivedBy = staff.StaffId,
            Reason = AbsenceReason.Sick,
            FirstAbsenceDate = new DateOnly(2026, 4, 21),
            LastAbsenceDate = new DateOnly(2026, 4, 21),
            Status = AbsenceStatus.Approved,
            CreatedAt = DateTime.UtcNow,
        };
        db.Absences.Add(absence);
        await db.SaveChangesAsync();

        var controller = new AbsenceController(db);
        var result = await controller.DeleteAbsence(absence.AbsenceId);

        Assert.IsType<OkObjectResult>(result);
        Assert.Equal(0, db.Absences.Count());
    }

    // ── GetAvailableSubs ───────────────────────────────────────────────────────

    [Fact]
    public async Task GetAvailableSubs_ReturnsBadRequest_WhenDateInvalid()
    {
        var db = GetDb("Absence_Subs_BadDate");
        var controller = new AbsenceController(db);

        var result = await controller.GetAvailableSubs("bad-date");

        var badRequest = Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task GetAvailableSubs_ReturnsEmptyList_WhenNoSubstituteRole()
    {
        var db = GetDb("Absence_Subs_NoRole");
        var controller = new AbsenceController(db);

        var result = await controller.GetAvailableSubs("2026-04-21");

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var list = Assert.IsAssignableFrom<List<AvailableSubDto>>(ok.Value);
        Assert.Empty(list);
    }

    // ── RequestAbsence ─────────────────────────────────────────────────────────

    [Fact]
    public async Task RequestAbsence_ReturnsBadRequest_WhenStaffNotFound()
    {
        var db = GetDb("Absence_Request_NoStaff");
        var controller = new AbsenceController(db);
        SetUser(controller, "unknown");

        var result = await controller.RequestAbsence(new CreateAbsenceRequestDto
        {
            FirstAbsenceDate = "2026-04-21",
            Reason = AbsenceReason.Sick
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task RequestAbsence_CreatesPendingAbsence()
    {
        var db = GetDb("Absence_Request_Ok");

        var staff = new Staff { UserId = "staff1", FirstName = "Bo", LastName = "B", ContractHours = 37 };
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        var controller = new AbsenceController(db);
        SetUser(controller, "staff1");

        var result = await controller.RequestAbsence(new CreateAbsenceRequestDto
        {
            FirstAbsenceDate = "2026-04-21",
            LastAbsenceDate = "2026-04-22",
            Reason = AbsenceReason.Vacation,
            Comment = "Holiday"
        });

        Assert.IsType<OkObjectResult>(result);
        var absence = db.Absences.First();
        Assert.Equal(AbsenceStatus.Pending, absence.Status);
        Assert.Equal(AbsenceReason.Vacation, absence.Reason);
    }

    // ── ApproveAbsence ─────────────────────────────────────────────────────────

    [Fact]
    public async Task ApproveAbsence_ReturnsNotFound_WhenAbsenceDoesNotExist()
    {
        var db = GetDb("Absence_Approve_NotFound");
        var controller = new AbsenceController(db);
        SetUser(controller, "sup1");

        var result = await controller.ApproveAbsence(999);

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task ApproveAbsence_ReturnsConflict_WhenAlreadyReviewed()
    {
        var db = GetDb("Absence_Approve_Conflict");

        var staff = new Staff { UserId = "u1", FirstName = "A", LastName = "B", ContractHours = 37 };
        db.Staff.Add(staff);
        await db.SaveChangesAsync();

        var absence = new Absence
        {
            StaffId = staff.StaffId,
            ReceivedBy = staff.StaffId,
            Reason = AbsenceReason.Sick,
            FirstAbsenceDate = new DateOnly(2026, 4, 21),
            Status = AbsenceStatus.Approved,
            CreatedAt = DateTime.UtcNow,
        };
        db.Absences.Add(absence);
        await db.SaveChangesAsync();

        var controller = new AbsenceController(db);
        SetUser(controller, "u1");

        var result = await controller.ApproveAbsence(absence.AbsenceId);

        Assert.IsType<ConflictObjectResult>(result);
    }

    [Fact]
    public async Task ApproveAbsence_ApprovesAbsence_WhenPending()
    {
        var db = GetDb("Absence_Approve_Ok");

        var supervisor = new Staff { UserId = "sup1", FirstName = "S", LastName = "S", ContractHours = 37 };
        var staff = new Staff { UserId = "st1", FirstName = "B", LastName = "B", ContractHours = 37 };
        db.Staff.AddRange(supervisor, staff);
        await db.SaveChangesAsync();

        var absence = new Absence
        {
            StaffId = staff.StaffId,
            Reason = AbsenceReason.Sick,
            FirstAbsenceDate = new DateOnly(2026, 4, 21),
            Status = AbsenceStatus.Pending,
            CreatedAt = DateTime.UtcNow,
        };
        db.Absences.Add(absence);
        await db.SaveChangesAsync();

        var controller = new AbsenceController(db);
        SetUser(controller, "sup1");

        var result = await controller.ApproveAbsence(absence.AbsenceId);

        Assert.IsType<OkObjectResult>(result);
        var updated = await db.Absences.FindAsync(absence.AbsenceId);
        Assert.Equal(AbsenceStatus.Approved, updated!.Status);
        Assert.Equal(supervisor.StaffId, updated.ReceivedBy);
    }

    // ── RejectAbsence ──────────────────────────────────────────────────────────

    [Fact]
    public async Task RejectAbsence_RejectsAbsence_WhenPending()
    {
        var db = GetDb("Absence_Reject_Ok");

        var supervisor = new Staff { UserId = "sup1", FirstName = "S", LastName = "S", ContractHours = 37 };
        var staff = new Staff { UserId = "st1", FirstName = "B", LastName = "B", ContractHours = 37 };
        db.Staff.AddRange(supervisor, staff);
        await db.SaveChangesAsync();

        var absence = new Absence
        {
            StaffId = staff.StaffId,
            Reason = AbsenceReason.Sick,
            FirstAbsenceDate = new DateOnly(2026, 4, 21),
            Status = AbsenceStatus.Pending,
            CreatedAt = DateTime.UtcNow,
        };
        db.Absences.Add(absence);
        await db.SaveChangesAsync();

        var controller = new AbsenceController(db);
        SetUser(controller, "sup1");

        var result = await controller.RejectAbsence(absence.AbsenceId);

        Assert.IsType<OkObjectResult>(result);
        var updated = await db.Absences.FindAsync(absence.AbsenceId);
        Assert.Equal(AbsenceStatus.Rejected, updated!.Status);
    }
}
