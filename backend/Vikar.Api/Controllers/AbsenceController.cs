using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Absences;

namespace Vikar.Api.Controllers;

[ApiController]
[Route("absences")]
[Authorize]
public class AbsenceController : ControllerBase
{
    private readonly AppDbContext _db;

    public AbsenceController(AppDbContext db)
    {
        _db = db;
    }

    // POST /absences
    // Marks a staff member as absent on a specific date
    [HttpPost]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> CreateAbsence([FromBody] CreateAbsenceDto dto)
    {
        if (!DateOnly.TryParse(dto.Date, out var date))
            return BadRequest("Date must be yyyy-MM-dd");

        var staff = await _db.Staff.FindAsync(dto.StaffId);
        if (staff == null) return NotFound("Staff not found");

        // The receiver is the currently logged-in user's staff record
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var receiver = await _db.Staff.FirstOrDefaultAsync(s => s.UserId == userId);
        if (receiver == null) return BadRequest("Could not identify the receiving staff member");

        // Check if absence already exists for this date
        var existing = await _db.Absences.AnyAsync(a =>
            a.StaffId == dto.StaffId &&
            a.FirstAbsenceDate <= date &&
            (a.LastAbsenceDate == null || a.LastAbsenceDate >= date));

        if (existing) return Conflict("Absence already registered for this date");

        var absence = new Absence
        {
            StaffId = dto.StaffId,
            ReceivedBy = receiver.StaffId,
            Reason = AbsenceReason.Sick, // default — extend later with reason picker
            FirstAbsenceDate = date,
            LastAbsenceDate = date, // single day absence
            Comment = dto.Comment,
        };

        _db.Absences.Add(absence);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Absence created", absenceId = absence.AbsenceId });
    }

    // DELETE /absences/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> DeleteAbsence(int id)
    {
        var absence = await _db.Absences.FindAsync(id);
        if (absence == null) return NotFound("Absence not found");

        // Find the shift for this staff member on this date
        var shift = await _db.Shifts
            .Include(s => s.Assugnments)
            .FirstOrDefaultAsync(s =>
                s.ShiftOwnerId == absence.StaffId &&
                s.Date == absence.FirstAbsenceDate);

        if (shift != null)
        {
            // Remove any substitute assignments on this shift
            var assignments = shift.Assugnments
                .Where(a => a.Status != AssignmentStatus.Rejected)
                .ToList();

            foreach (var assignment in assignments)
                _db.Assignments.Remove(assignment);

            // Reset shift status back to Open
            shift.Status = ShiftStatus.Open;
        }

        _db.Absences.Remove(absence);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Absence and substitute assignment removed" });
    }

    // GET /absences/available-subs?date=2026-04-21
    // Returns substitutes who are NOT already assigned on the given date
    [HttpGet("available-subs")]
    public async Task<ActionResult<List<AvailableSubDto>>> GetAvailableSubs([FromQuery] string date)
    {
        if (!DateOnly.TryParse(date, out var parsedDate))
            return BadRequest("Date must be yyyy-MM-dd");

        // Find the Substitute role ID
        var substituteRole = await _db.Roles
            .FirstOrDefaultAsync(r => r.Name == "Substitute");

        if (substituteRole == null) return Ok(new List<AvailableSubDto>());

        // Get user IDs that have the Substitute role
        var substituteUserIds = await _db.UserRoles
            .Where(ur => ur.RoleId == substituteRole.Id)
            .Select(ur => ur.UserId)
            .ToListAsync();

        // Get Staff records for those users
        var substituteStaff = await _db.Staff
            .Where(s => substituteUserIds.Contains(s.UserId))
            .ToListAsync();

        // Get StaffIds already assigned on this date (not rejected)
        var assignedIds = await _db.Assignments
            .Where(a => a.Shift.Date == parsedDate && a.Status != AssignmentStatus.Rejected)
            .Select(a => a.StaffId)
            .ToListAsync();

        var available = substituteStaff
            .Where(s => !assignedIds.Contains(s.StaffId))
            .Select(s => new AvailableSubDto
            {
                StaffId = s.StaffId,
                Name = $"{s.FirstName} {s.LastName}",
            })
            .ToList();

        return Ok(available);
    }
}
