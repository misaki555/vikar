using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Absences;
using Microsoft.AspNetCore.Http.HttpResults;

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
            a.Status != AbsenceStatus.Rejected &&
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
            Status = AbsenceStatus.Approved,  // ← supervisor directly approves
            CreatedAt = DateTime.UtcNow,
            ReviewedAt = DateTime.UtcNow,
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

        
        var start = absence.FirstAbsenceDate;
        var end = absence.LastAbsenceDate ?? start;

        
        var shifts = await _db.Shifts
            .Where(s =>
                s.ShiftOwnerId == absence.StaffId &&
                s.Date >= start &&
                s.Date <= end)
            .ToListAsync();

        
        var shiftIds = shifts.Select(s => s.ShiftId).ToList();

        var assignments = await _db.Assignments
            .Where(a => shiftIds.Contains(a.ShiftId))
            .ToListAsync();

        
        _db.Assignments.RemoveRange(assignments);

        
        foreach (var shift in shifts)
        {
            shift.Status = ShiftStatus.Open;
        }

        var extraShifts = await _db.Shifts
            .Where(s =>
                s.Date >= start &&
                s.Date <= end &&
                s.ShiftType == ShiftType.ExtraHelp)
            .ToListAsync();

        _db.Shifts.RemoveRange(extraShifts);

        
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

        var substituteRole = await _db.Roles
            .FirstOrDefaultAsync(r => r.Name == "Substitute");

        if (substituteRole == null) return Ok(new List<AvailableSubDto>());

        var substituteUserIds = await _db.UserRoles
            .Where(ur => ur.RoleId == substituteRole.Id)
            .Select(ur => ur.UserId)
            .ToListAsync();

        var substituteStaff = await _db.Staff
            .Where(s => substituteUserIds.Contains(s.UserId))
            .ToListAsync();

        // Already assigned that day
        var assignedIds = await _db.Assignments
            .Where(a => a.Shift.Date == parsedDate && a.Status != AssignmentStatus.Rejected)
            .Select(a => a.StaffId)
            .ToListAsync();

        // Absent that day (approved absences)
        var absentIds = await _db.Absences
            .Where(a => a.Status == AbsenceStatus.Approved &&
                        a.FirstAbsenceDate <= parsedDate &&
                        (a.LastAbsenceDate == null || a.LastAbsenceDate >= parsedDate))
            .Select(a => a.StaffId)
            .ToListAsync();

        var available = substituteStaff
            .Where(s => !assignedIds.Contains(s.StaffId) && !absentIds.Contains(s.StaffId))
            .Select(s => new AvailableSubDto
            {
                StaffId = s.StaffId,
                Name = $"{s.FirstName} {s.LastName}",
            })
            .ToList();

        return Ok(available);
    }

    // Post absences request
    [HttpPost("request")]
[Authorize(Roles = "Staff,Substitute")]
public async Task<ActionResult> RequestAbsence([FromBody] CreateAbsenceRequestDto dto)
{
    if (!DateOnly.TryParse(dto.FirstAbsenceDate, out var firstDate))
        return BadRequest("FirstAbsenceDate must be yyyy-MM-dd");

    DateOnly lastDate = firstDate;

    if (!string.IsNullOrWhiteSpace(dto.LastAbsenceDate))
    {
        if (!DateOnly.TryParse(dto.LastAbsenceDate, out lastDate))
            return BadRequest("LastAbsenceDate must be yyyy-MM-dd");
    }
     if (lastDate < firstDate)
        return BadRequest("LastAbsenceDate cannot be before FirstAbsenceDate");

    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    var staff = await _db.Staff.FirstOrDefaultAsync(s => s.UserId == userId);
    
    if (staff == null)
        return BadRequest("Could not identify current staff member");
    
    var existing = await _db.Absences.AnyAsync(a =>
        a.StaffId == staff.StaffId &&
        a.FirstAbsenceDate <= lastDate &&
        (a.LastAbsenceDate == null || a.LastAbsenceDate >= firstDate) &&
        a.Status != AbsenceStatus.Rejected);
    
    if (existing)
        return Conflict("Absence request alredy exists for this period");

    var absence = new Absence
    {
        StaffId = staff.StaffId,
        ReceivedBy = null,
        Reason = dto.Reason,
        FirstAbsenceDate = firstDate,
        LastAbsenceDate = lastDate,
        Comment = dto.Comment,
        Status = AbsenceStatus.Pending,
        CreatedAt = DateTime.UtcNow,
    };


    _db.Absences.Add(absence);
    await _db.SaveChangesAsync();

    return Ok(new
    {
        message = "Absence request sent",
        absenceId = absence.AbsenceId
    });

}
//GET absences pending
[HttpGet("pending")]
[Authorize(Roles = "Admin,Supervisor")]
public async Task<ActionResult> GetPendingAbsences()
    {
        var pending = await _db.Absences
            .Include(a => a.Staff)
            .Where(a => a.Status == AbsenceStatus.Pending)
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new
            {
                a.AbsenceId,
                a.StaffId,
                StaffName = a.Staff.FirstName + " " + a.Staff.LastName,
                a.Reason,
                a.FirstAbsenceDate,
                a.LastAbsenceDate,
                a.Comment,
                a.Status,
                a.CreatedAt
            })
            .ToListAsync();
        return Ok(pending);
    }

//Post absence approve
[HttpPost("{id}/approve")]
[Authorize(Roles = "Admin,Supervisor")]
public async Task<ActionResult> ApproveAbsence(int id)
    {
        var absence = await _db.Absences.FindAsync(id);

        if (absence == null)
            return NotFound("Absence not found");

        if (absence.Status != AbsenceStatus.Pending)
            return Conflict("Absence request has alredy beed reviewed");

        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var supervisor = await _db.Staff
            .FirstOrDefaultAsync(s => s.UserId == userId);

        if (supervisor == null)
            return BadRequest("Could not identify supervisor");
        
        absence.Status = AbsenceStatus.Approved;
        absence.ReceivedBy = supervisor.StaffId;
        absence.ReviewedAt = DateTime.UtcNow;

        var absenceDates = new List<DateOnly>();
        var current = absence.FirstAbsenceDate;
        var last = absence.LastAbsenceDate ?? absence.FirstAbsenceDate;
        while (current <= last)
        {
            absenceDates.Add(current);
            current = current.AddDays(1);
        }
        await _db.SaveChangesAsync();

        return Ok(new { message = "Absence approved" });
    }

//POST absence rejected
[HttpPost("{id}/reject")]
[Authorize(Roles = "Admin,Supervisor")]
public async Task<ActionResult> RejectAbsence(int id)
    {
        var absence = await _db.Absences.FindAsync(id);

        if (absence == null)
            return NotFound("Absence not found");

        if (absence.Status != AbsenceStatus.Pending)
            return Conflict("Absence request has alredy been reviewed");

        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;


        var supervisor = await _db.Staff
            .FirstOrDefaultAsync(s => s.UserId == userId);

        if (supervisor == null)
            return BadRequest("Could not identify supervisor");

        absence.Status = AbsenceStatus.Rejected;
        absence.ReceivedBy = supervisor.StaffId;
        absence.ReviewedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return Ok(new { message = "Absence rejected"});
    }

//Get adsence request so user can se status
[HttpGet("my-requests")]
[Authorize(Roles = "Staff,Substitute")]
public async Task<ActionResult> GetMyAbsenceRequests()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var staff = await _db.Staff.FirstOrDefaultAsync(s => s.UserId == userId);

        if (staff == null)
            return BadRequest("Could not identify current staff member");

        var requests = await _db.Absences
            .Where(a => a.StaffId == staff.StaffId)
            .OrderByDescending(async => async.CreatedAt)
            .Select(a => new
            {
                a.AbsenceId,
                a.Reason,
                a.FirstAbsenceDate,
                a.LastAbsenceDate,
                a.Comment,
                a.Status,
                a.CreatedAt,
                a.ReviewedAt
            })
            .ToListAsync();

        return Ok(requests);
    }
    
// DELETE /absences/my-requests/{id}
[HttpDelete("my-requests/{id}")]
[Authorize(Roles = "Staff,Substitute")]
public async Task<ActionResult> DeleteMyAbsenceRequest(int id)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    var staff = await _db.Staff.FirstOrDefaultAsync(s => s.UserId == userId);

    if (staff == null)
        return BadRequest("Could not identify current staff member");

    var absence = await _db.Absences.FirstOrDefaultAsync(a =>
        a.AbsenceId == id &&
        a.StaffId == staff.StaffId);
        if (absence == null)
        return NotFound("Absence request not found");

    if (absence.Status == AbsenceStatus.Pending)
        return Conflict("You cannot delete a pending absence request");

    _db.Absences.Remove(absence);
    await _db.SaveChangesAsync();

    return Ok(new { message = "Absence request deleted" });
}

    // GET /absences
    [HttpGet]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> GetAllAbsences()
    {
        var absences = await _db.Absences
            .Include(a => a.Staff)
            .Include(a => a.ReceivedByStaff)
            .Where(a => a.Status == AbsenceStatus.Approved)
            .OrderByDescending(a => a.FirstAbsenceDate)
            .Select(a => new
            {
                a.AbsenceId,
                a.StaffId,
                a.Reason,
                a.FirstAbsenceDate,
                a.LastAbsenceDate,
                a.Comment,
                a.Status,
                Staff = new
                {
                    a.Staff.StaffId,
                    a.Staff.FirstName,
                    a.Staff.LastName,
                },
                ReceivedByStaff = a.ReceivedByStaff == null ? null : new
                {
                    a.ReceivedByStaff.StaffId,
                    a.ReceivedByStaff.FirstName,
                    a.ReceivedByStaff.LastName,
                }
            })
            .ToListAsync();

        return Ok(absences);
    }
}
