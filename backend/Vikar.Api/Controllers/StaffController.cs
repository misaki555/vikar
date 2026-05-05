using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Staff;

namespace Vikar.Api.Controllers;

[ApiController]
[Route("staff")]
[Authorize]
public class StaffController : ControllerBase
{
    private readonly AppDbContext _db;

    public StaffController(AppDbContext db)
    {
        _db = db;
    }

    // PATCH /staff/{id}/base-hours
    // Updates the base (default) working hours for a staff member.
    // All future auto-generated shifts will use these hours.
    [HttpPatch("{id}/base-hours")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> UpdateBaseHours(int id, [FromBody] UpdateBaseHoursDto dto)
    {
        if (!TimeOnly.TryParseExact(dto.BaseStart, "HH\\:mm", out var start) ||
            !TimeOnly.TryParseExact(dto.BaseEnd, "HH\\:mm", out var end))
            return BadRequest("BaseStart and BaseEnd must be valid times (HH:mm)");

        var staff = await _db.Staff.FindAsync(id);
        if (staff == null) return NotFound("Staff not found");

        staff.BaseStartWork = start;
        staff.BaseEndWork = end;

        await _db.SaveChangesAsync();
        return Ok(new { message = "Base hours updated" });
    }

    // PATCH /staff/shifts/{shiftId}/hours
    // Updates the hours of a specific shift.
    // If ApplyToFuture is true, also updates all future shifts for the same
    // staff member that have NOT been manually overridden (i.e. still match
    // the old time), from the current week onwards.
    [HttpPatch("shifts/{shiftId}/hours")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> UpdateShiftHours(int shiftId, [FromBody] UpdateShiftHoursDto dto)
    {
        if (!TimeOnly.TryParseExact(dto.Start, "HH\\:mm", out var start) ||
            !TimeOnly.TryParseExact(dto.End, "HH\\:mm", out var end))
            return BadRequest("Start and End must be valid times (HH:mm)");

        if (end <= start)
            return BadRequest("End time must be after Start time");

        var shift = await _db.Shifts.FindAsync(shiftId);
        if (shift == null) return NotFound("Shift not found");

        var oldStart = shift.StartWork;
        var oldEnd = shift.EndWork;

        shift.StartWork = start;
        shift.EndWork = end;
        shift.ManualOverride = true; // mark as manually changed

        var updatedCount = 1;

        if (dto.ApplyToFuture)
        {
            // Update all future shifts for this staff member that still have
            // the OLD times (not manually overridden by someone else)
            var futureShifts = await _db.Shifts
                .Where(s =>
                    s.ShiftOwnerId == shift.ShiftOwnerId &&
                    s.Date > shift.Date &&
                    s.StartWork == oldStart &&
                    s.EndWork == oldEnd &&
                    !s.ManualOverride)
                .ToListAsync();

            foreach (var s in futureShifts)
            {
                s.StartWork = start;
                s.EndWork = end;
                s.ManualOverride = true;
            }

            updatedCount += futureShifts.Count;

            // Also update the staff base hours so NEW generated shifts use the new time
            var staff = await _db.Staff.FindAsync(shift.ShiftOwnerId);
            if (staff != null)
            {
                staff.BaseStartWork = start;
                staff.BaseEndWork = end;
            }
        }

        await _db.SaveChangesAsync();
        return Ok(new { message = $"Updated {updatedCount} shift(s)" });
    }
}
