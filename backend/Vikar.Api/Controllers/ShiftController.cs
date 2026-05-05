using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Shifts;

namespace Vikar.Api.Controllers;

[ApiController]
[Route("shifts")]
[Authorize]
public class ShiftController : ControllerBase
{
    private readonly AppDbContext _db;

    public ShiftController(AppDbContext db)
    {
        _db = db;
    }

    // POST /shifts
    // Create a single shift for a staff member on a specific date
    [HttpPost]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> CreateShift([FromBody] CreateShiftDto dto)
    {
        if (!DateOnly.TryParse(dto.Date, out var date))
            return BadRequest("Date must be yyyy-MM-dd");

        if (!TimeOnly.TryParseExact(dto.Start, "HH\\:mm", out var start) || !TimeOnly.TryParseExact(dto.End, "HH\\:mm", out var end))
            return BadRequest("Start/End must be HH:mm");

        var staff = await _db.Staff.FindAsync(dto.StaffId);
        if (staff == null) return NotFound("Staff not found");

        var house = await _db.Houses.FindAsync(dto.HouseId);
        if (house == null) return NotFound("House not found");

        // Check if shift already exists for this staff on this date
        var existing = await _db.Shifts
            .AnyAsync(s => s.ShiftOwnerId == dto.StaffId && s.Date == date);
        if (existing)
            return Conflict("Shift already exists for this staff member on this date");

        var shift = new Shift
        {
            HouseId = dto.HouseId,
            Date = date,
            StartWork = start,
            EndWork = end,
            ShiftOwnerId = dto.StaffId,
            Status = ShiftStatus.Open,
            Urgency = UrgencyLevel.Low,
            UrgencyOverride = false,
            ShiftType = ShiftType.Normal,
        };

        _db.Shifts.Add(shift);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Shift created", shiftId = shift.ShiftId });
    }


    [HttpGet("get week")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> GetShifts([FromQuery] string weekStart)
    {
        if (!DateOnly.TryParse(weekStart, out var monday))
            return BadRequest();
        var friday = monday.AddDays(4);
        var shifts = await _db.Shifts
            .Where(s => s.Date >= monday && s.Date <= friday)
            .Select(s => new { s.ShiftId, s.Date, s.ShiftOwnerId })
            .ToListAsync();
        return Ok(shifts);
    }

    // POST /shifts/generate-week
    // Auto-generates shifts for all staff in all houses for a given week
    // based on their house WorkingHours. Skips days where IsOpen = false.
    [HttpPost("generate-week")]
    [Authorize(Roles = "Supervisor")]
    public async Task<ActionResult> GenerateWeek([FromBody] GenerateWeekDto dto)
    {
        if (!DateOnly.TryParse(dto.WeekStart, out var monday))
            return BadRequest("WeekStart must be yyyy-MM-dd");

        var houses = await _db.Houses
            .Include(h => h.StaffMembers)
            .Include(h => h.WorkingHours)
            .ToListAsync();

        var created = 0;
        var skipped = 0;

        foreach (var house in houses)
        {   
            foreach (var staff in house.StaffMembers)
            {
                // Go through Mon-Fri
                for (int i = 0; i < 5; i++)
                {
                    var date = monday.AddDays(i);

                    // Skip if shift already exists
                    var exists = await _db.Shifts
                        .AnyAsync(s => s.ShiftOwnerId == staff.StaffId && s.Date == date);
                    if (exists)
                    {
                        skipped++;
                        continue;
                    }

                    var shift = new Shift
                    {
                        HouseId = house.HouseId,
                        Date = date,
                        StartWork = staff.BaseStartWork,   
                        EndWork = staff.BaseEndWork,     
                        ShiftOwnerId = staff.StaffId,
                        Status = ShiftStatus.Open,
                        Urgency = UrgencyLevel.Low,
                        UrgencyOverride = false,
                        ShiftType = ShiftType.Normal,
                        ManualOverride = false,              
                    };

                    _db.Shifts.Add(shift);
                    created++;
                }
            }
        }

        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = $"Generated {created} shifts, skipped {skipped}",
            created,
            skipped
        });
    }

    // DELETE /shifts/{id}
    // Delete a single shift
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> DeleteShift(int id)
    {
        var shift = await _db.Shifts.FindAsync(id);
        if (shift == null) return NotFound("Shift not found");

        _db.Shifts.Remove(shift);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Shift deleted" });
    }
}
