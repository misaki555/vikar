using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Schedule;

namespace Vikar.Api.Controllers;

[ApiController]
[Route("api/schedule")]
[Authorize]
public class ScheduleController : ControllerBase
{
    private readonly AppDbContext _db;

    public ScheduleController(AppDbContext db)
    {
        _db = db;
    }

    // GET /api/schedule?weekStart=2026-04-13
    // Returns all houses with staff and their shifts for Mon-Fri of the given week
    [HttpGet]
    public async Task<ActionResult<WeekScheduleDto>> GetWeekSchedule([FromQuery] string weekStart)
    {
        if (!DateOnly.TryParse(weekStart, out var monday))
            return BadRequest("weekStart must be a valid date (yyyy-MM-dd)");

        var friday = monday.AddDays(4);

        // Load houses with staff members, working hours, and shifts for the week
        var houses = await _db.Houses
            .Include(h => h.StaffMembers)
            .Include(h => h.WorkingHours)
            .Include(h => h.Shifts.Where(s => s.Date >= monday && s.Date <= friday))
                .ThenInclude(s => s.Assugnments)
                    .ThenInclude(a => a.Staff)
            .ToListAsync();

        var houseDtos = houses.Select(house =>
        {
            // Build the opening hours label from WorkingHours, e.g. "07:00 - 17:00"
            var monHours = house.WorkingHours
                .FirstOrDefault(w => w.WeekDay == WeekDay.Monday && w.IsOpen);
            var hoursLabel = monHours != null
                ? $"{monHours.StartWork:HH\\:mm} - {monHours.EndWork:HH\\:mm}"
                : "—";

            var staffDtos = house.StaffMembers.Select(staff => new StaffRowDto
            {
                Id = staff.StaffId,
                Name = $"{staff.FirstName} {staff.LastName}",
                WeeklyHours = $"{staff.ContractHours}h",
                Shifts = new ShiftDaysDto
                {
                    Monday = GetShiftSlot(house.Shifts, staff.StaffId, monday),
                    Tuesday = GetShiftSlot(house.Shifts, staff.StaffId, monday.AddDays(1)),
                    Wednesday = GetShiftSlot(house.Shifts, staff.StaffId, monday.AddDays(2)),
                    Thursday = GetShiftSlot(house.Shifts, staff.StaffId, monday.AddDays(3)),
                    Friday = GetShiftSlot(house.Shifts, staff.StaffId, monday.AddDays(4)),
                }
            }).ToList();

            return new HouseScheduleDto
            {
                Id = house.HouseId,
                Name = house.HouseName,
                Area = house.Area,
                Hours = hoursLabel,
                StaffCount = house.StaffMembers.Count,
                ChildrenCount = house.Children,
                Norm = house.Norm,
                IsFullyStaffed = house.StaffMembers.Count >= house.Norm,
                Staff = staffDtos,
                Notes = new NotesDaysDto(), 
            };
        }).ToList();

        return Ok(new WeekScheduleDto
        {
            WeekStart = monday.ToString("yyyy-MM-dd"),
            WeekLabel = $"{monday:MMMM d} - {friday:MMMM d, yyyy}",
            Houses = houseDtos,
        });
    }

    // POST /api/schedule/assign-substitute
    // Assigns a substitute staff member to an existing open shift
    [HttpPost("assign-substitute")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> AssignSubstitute([FromBody] AssignSubstituteDto dto)
    {
        var shift = await _db.Shifts
            .Include(s => s.Assugnments)
            .FirstOrDefaultAsync(s => s.ShiftId == dto.ShiftId);

        if (shift == null)
            return NotFound("Shift not found");

        if (shift.Status == ShiftStatus.Assigned)
            return BadRequest("Shift is already assigned");

        var substitute = await _db.Staff.FindAsync(dto.SubstituteId);
        if (substitute == null)
            return NotFound("Substitute not found");

        // Check substitute is not already assigned that day
        var conflict = await _db.Assignments
            .AnyAsync(a =>
                a.StaffId == dto.SubstituteId &&
                a.Shift.Date == shift.Date &&
                a.Status != AssignmentStatus.Rejected);

        if (conflict)
            return Conflict("Substitute already has a shift on this date");

        var assignment = new Assignment
        {
            ShiftId = shift.ShiftId,
            StaffId = dto.SubstituteId,
            StartTime = shift.StartWork,
            EndTime = shift.EndWork,
            Status = AssignmentStatus.Pending,
            IsLocked = false,
            IsVisit = false,
        };

        shift.Status = ShiftStatus.Assigned;

        _db.Assignments.Add(assignment);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Substitute assigned", assignmentId = assignment.AssignmentId });
    }

    // POST /api/schedule/extra-coverage
    // Creates a new extra shift for a house on a specific date
    [HttpPost("extra-coverage")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> CreateExtraCoverage([FromBody] CreateExtraCoverageDto dto)
    {
        if (!DateOnly.TryParse(dto.Date, out var date))
            return BadRequest("Date must be a valid date (yyyy-MM-dd)");

        var house = await _db.Houses
            .Include(h => h.StaffMembers)
            .FirstOrDefaultAsync(h => h.HouseId == dto.HouseId);

        if (house == null)
            return NotFound("House not found");

        // Shift owner defaults to the first staff member of the house
        // TODO: adjust if you store a designated supervisor per house
        var owner = house.StaffMembers.FirstOrDefault();
        if (owner == null)
            return BadRequest("House has no staff to own this shift");

        if (!TimeOnly.TryParse(dto.Start, out var start) || !TimeOnly.TryParse(dto.End, out var end))
            return BadRequest("Start/End must be valid times (HH:mm)");

        var shift = new Shift
        {
            HouseId = dto.HouseId,
            Date = date,
            StartWork = start,
            EndWork = end,
            ShiftOwnerId = owner.StaffId,
            Status = ShiftStatus.Open,
            Urgency = UrgencyLevel.Medium,
            UrgencyOverride = false,
            ShiftType = ShiftType.ExtraHelp,
        };

        _db.Shifts.Add(shift);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Extra coverage shift created", shiftId = shift.ShiftId });
    }

    // ─── Private helper ───────────────────────────────────────────────────────

    // Finds the shift owned by a staff member on a given date and maps it to a DTO
    private static ShiftSlotDto? GetShiftSlot(
        ICollection<Shift> shifts,
        int staffId,
        DateOnly date)
    {
        var shift = shifts.FirstOrDefault(s =>
            s.Date == date && s.ShiftOwnerId == staffId);

        if (shift == null) return null;

        // Most recent non-rejected assignment
        var assignment = shift.Assugnments
            .Where(a => a.Status != AssignmentStatus.Rejected)
            .OrderByDescending(a => a.AssignmentId)
            .FirstOrDefault();

        return new ShiftSlotDto
        {
            ShiftId = shift.ShiftId,
            Start = shift.StartWork.ToString("HH:mm"),
            End = shift.EndWork.ToString("HH:mm"),
            Status = shift.Status.ToString(),
            ShiftType = shift.ShiftType.ToString(),
            Note = shift.Note,
            AssignedSub = assignment == null ? null : new AssignedSubDto
            {
                AssignmentId = assignment.AssignmentId,
                StaffId = assignment.StaffId,
                Name = $"{assignment.Staff.FirstName} {assignment.Staff.LastName}",
                Status = assignment.Status.ToString(),
            }
        };
    }
}
