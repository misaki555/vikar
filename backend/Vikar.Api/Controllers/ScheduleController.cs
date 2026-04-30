using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Schedule;
using System.Security.Claims;

namespace Vikar.Api.Controllers;

[ApiController]
[Route("schedule")]
[Authorize]
public class ScheduleController : ControllerBase
{
    private readonly AppDbContext _db;

    public ScheduleController(AppDbContext db)
    {
        _db = db;
    }

    // GET /schedule?weekStart=2026-04-20
    [HttpGet]
    public async Task<ActionResult<WeekScheduleDto>> GetWeekSchedule([FromQuery] string weekStart)
    {
        if (!DateOnly.TryParse(weekStart, out var monday))
            return BadRequest("weekStart must be yyyy-MM-dd");

        var friday = monday.AddDays(4);
        var dayNames = new[] { "monday", "tuesday", "wednesday", "thursday", "friday" };

        var houses = await _db.Houses
            .Include(h => h.StaffMembers)
            .Include(h => h.WorkingHours)
            .Include(h => h.Shifts.Where(s => s.Date >= monday && s.Date <= friday))
                .ThenInclude(s => s.Assugnments)
                    .ThenInclude(a => a.Staff)
            .Include(h => h.Notes.Where(n => n.Date >= monday && n.Date <= friday))
            .ToListAsync();

        var absences = await _db.Absences
            .Where(a => a.Status == AbsenceStatus.Approved &&
                    a.FirstAbsenceDate <= friday &&
                    (a.LastAbsenceDate == null || a.LastAbsenceDate >= monday))
            .ToListAsync();

        var houseDtos = houses.Select(house =>
        {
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
                    Monday = GetShiftSlot(house.Shifts, absences, staff.StaffId, monday),
                    Tuesday = GetShiftSlot(house.Shifts, absences, staff.StaffId, monday.AddDays(1)),
                    Wednesday = GetShiftSlot(house.Shifts, absences, staff.StaffId, monday.AddDays(2)),
                    Thursday = GetShiftSlot(house.Shifts, absences, staff.StaffId, monday.AddDays(3)),
                    Friday = GetShiftSlot(house.Shifts, absences, staff.StaffId, monday.AddDays(4)),
                }
            }).ToList();

            var extraCoverage = new Dictionary<string, List<ExtraCoverageSlotDto>>();
            for (int i = 0; i < 5; i++)
            {
                var date = monday.AddDays(i);
                var extraShifts = house.Shifts
                    .Where(s => s.Date == date && s.ShiftType == ShiftType.ExtraHelp)
                    .ToList();

                extraCoverage[dayNames[i]] = extraShifts.Select(s =>
                {
                    var assignment = s.Assugnments
                        .Where(a => a.Status != AssignmentStatus.Rejected)
                        .OrderByDescending(a => a.AssignmentId)
                        .FirstOrDefault();

                    return new ExtraCoverageSlotDto
                    {
                        ShiftId = s.ShiftId,
                        Start = s.StartWork.ToString("HH:mm"),
                        End = s.EndWork.ToString("HH:mm"),
                        AssignedSub = assignment == null ? null : new AssignedSubDto
                        {
                            AssignmentId = assignment.AssignmentId,
                            StaffId = assignment.StaffId,
                            Name = $"{assignment.Staff.FirstName} {assignment.Staff.LastName}",
                            Status = assignment.Status.ToString(),
                        }
                    };
                }).ToList();
            }

            // ── Staffing status ────────────────────────────────────────────────────
            var requiredStaff = house.Norm > 0
                ? (int)Math.Ceiling((double)house.Children / house.Norm)
                : 0;

            // Calculate status for each day and use the worst one
            var worstStatus = "green";

            for (int i = 0; i < 5; i++)
            {
                var date = monday.AddDays(i);

                // Staff absent this day WITHOUT a substitute covering them
                var absentWithoutSub = absences.Count(a =>
                    house.StaffMembers.Any(s => s.StaffId == a.StaffId) &&
                    a.FirstAbsenceDate <= date &&
                    (a.LastAbsenceDate == null || a.LastAbsenceDate >= date) &&
                    !house.Shifts.Any(s =>
                        s.Date == date &&
                        s.ShiftOwnerId == a.StaffId &&
                        s.Assugnments.Any(ass => ass.Status != AssignmentStatus.Rejected)));

                // Extra subs added via extra coverage
                var extraSubs = house.Shifts.Count(s =>
                    s.Date == date &&
                    s.ShiftType == ShiftType.ExtraHelp &&
                    s.Assugnments.Any(a => a.Status != AssignmentStatus.Rejected));

                var actualStaff = (house.StaffMembers.Count - absentWithoutSub) + extraSubs;

                var dayStatus = actualStaff >= requiredStaff ? "green"
                    : actualStaff == requiredStaff - 1 ? "orange"
                    : "red";

                // Escalate to worst status
                if (dayStatus == "red") { worstStatus = "red"; break; }
                if (dayStatus == "orange") worstStatus = "orange";
            }

            var staffingStatus = worstStatus;

            return new HouseScheduleDto
            {
                Id = house.HouseId,
                Name = house.HouseName,
                Area = house.Area,
                Hours = hoursLabel,
                StaffCount = house.StaffMembers.Count,
                ChildrenCount = house.Children,
                Norm = house.Norm,
                RequiredStaff = requiredStaff,
                StaffingStatus = staffingStatus,
                Staff = staffDtos,
                Notes = new NotesDaysDto
                {
                    Monday = house.Notes.FirstOrDefault(n => n.Date == monday)?.Note ?? "",
                    Tuesday = house.Notes.FirstOrDefault(n => n.Date == monday.AddDays(1))?.Note ?? "",
                    Wednesday = house.Notes.FirstOrDefault(n => n.Date == monday.AddDays(2))?.Note ?? "",
                    Thursday = house.Notes.FirstOrDefault(n => n.Date == monday.AddDays(3))?.Note ?? "",
                    Friday = house.Notes.FirstOrDefault(n => n.Date == monday.AddDays(4))?.Note ?? "",
                },
                ExtraCoverage = extraCoverage,
            };
        }).ToList();

        return Ok(new WeekScheduleDto
        {
            WeekStart = monday.ToString("yyyy-MM-dd"),
            WeekLabel = $"{monday:MMMM d} - {friday:MMMM d, yyyy}",
            Houses = houseDtos,
        });
    }

    // POST /schedule/assign-substitute
    [HttpPost("assign-substitute")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> AssignSubstitute([FromBody] AssignSubstituteDto dto)
    {
        var shift = await _db.Shifts
            .Include(s => s.Assugnments)
            .FirstOrDefaultAsync(s => s.ShiftId == dto.ShiftId);

        if (shift == null) return NotFound("Shift not found");

        var substitute = await _db.Staff.FindAsync(dto.SubstituteId);
        if (substitute == null) return NotFound("Substitute not found");

        var conflict = await _db.Assignments.AnyAsync(a =>
            a.StaffId == dto.SubstituteId &&
            a.Shift.Date == shift.Date &&
            a.Status != AssignmentStatus.Rejected);

        if (conflict) return Conflict("Substitute already has a shift on this date");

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

    // POST /schedule/extra-coverage
    [HttpPost("extra-coverage")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> CreateExtraCoverage([FromBody] CreateExtraCoverageDto dto)
    {
        if (!DateOnly.TryParse(dto.Date, out var date))
            return BadRequest("Date must be yyyy-MM-dd");

        var house = await _db.Houses
            .Include(h => h.StaffMembers)
            .FirstOrDefaultAsync(h => h.HouseId == dto.HouseId);

        if (house == null) return NotFound("House not found");

        var substitute = await _db.Staff.FindAsync(dto.SubstituteId);
        if (substitute == null) return NotFound("Substitute not found");

        var conflict = await _db.Assignments.AnyAsync(a =>
            a.StaffId == dto.SubstituteId &&
            a.Shift.Date == date &&
            a.Status != AssignmentStatus.Rejected);

        if (conflict) return Conflict("Substitute already has a shift on this date");

        if (!TimeOnly.TryParse(dto.Start, out var start) || !TimeOnly.TryParse(dto.End, out var end))
            return BadRequest("Start/End must be HH:mm");

        var owner = house.StaffMembers.FirstOrDefault() ?? substitute;

        var shift = new Shift
        {
            HouseId = dto.HouseId,
            Date = date,
            StartWork = start,
            EndWork = end,
            ShiftOwnerId = owner.StaffId,
            Status = ShiftStatus.Assigned,
            Urgency = UrgencyLevel.Low,
            UrgencyOverride = false,
            ShiftType = ShiftType.ExtraHelp,
        };

        _db.Shifts.Add(shift);
        await _db.SaveChangesAsync();

        var assignment = new Assignment
        {
            ShiftId = shift.ShiftId,
            StaffId = dto.SubstituteId,
            StartTime = start,
            EndTime = end,
            Status = AssignmentStatus.Pending,
            IsLocked = false,
            IsVisit = false,
        };

        _db.Assignments.Add(assignment);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Extra coverage created", shiftId = shift.ShiftId });
    }

    // ─── Helper ───────────────────────────────────────────────────────────────

    private static ShiftSlotDto? GetShiftSlot(
        ICollection<Shift> shifts,
        List<Absence> absences,
        int staffId,
        DateOnly date)
    {
        var shift = shifts.FirstOrDefault(s =>
            s.Date == date && s.ShiftOwnerId == staffId);

        if (shift == null) return null;

        var absence = absences.FirstOrDefault(a =>
            a.StaffId == staffId &&
            a.FirstAbsenceDate <= date &&
            (a.LastAbsenceDate == null || a.LastAbsenceDate >= date));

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
            HasAbsence = absence != null,
            AbsenceId = absence?.AbsenceId,
            AssignedSub = assignment == null ? null : new AssignedSubDto
            {
                AssignmentId = assignment.AssignmentId,
                StaffId = assignment.StaffId,
                Name = $"{assignment.Staff.FirstName} {assignment.Staff.LastName}",
                Status = assignment.Status.ToString(),
            }
        };
    }
//GET my schedule
[HttpGet("my-schedule")]
[Authorize(Roles = "Staff,Substitute")]
public async Task<ActionResult> GetMySchedule([FromQuery] string weekStart)
    {
        if (!DateOnly.TryParse(weekStart, out var monday))
        return BadRequest("weekStart must be yyyy-MM-dd");

        var friday = monday.AddDays(4);

        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var staff = await _db.Staff
            .FirstOrDefaultAsync(s => s.UserId == userId);

        if (staff == null)
            return BadRequest("Could not identify current staff member");

        var shifts = await _db.Shifts
            .Include(s => s.House)
            .Include(s => s.Assugnments)
                .ThenInclude(a => a.Staff)
            .Where(s =>
                s.Date >= monday &&
                s.Date <= friday &&
                (
                    s.ShiftOwnerId == staff.StaffId ||
                    s.Assugnments.Any(a =>
                        a.StaffId == staff.StaffId &&
                        a.Status != AssignmentStatus.Rejected)
                ))
            .OrderBy(s => s.Date)
            .ThenBy(s => s.StartWork)
            .Select(s => new
            {
                s.ShiftId,
                s.Date,
                Start = s.StartWork.ToString("HH:mm"),
                End = s.EndWork.ToString("HH:mm"),
                s.Status,
                s.ShiftType,
                s.HouseId,
                HouseName = s.House.HouseName,

                IsOwner = s.ShiftOwnerId == staff.StaffId,
                IsAssignedSubstitute = s.Assugnments.Any(a =>
                    a.StaffId == staff.StaffId &&
                    a.Status != AssignmentStatus.Rejected),

                AssignmentStatus = s.Assugnments
                    .Where(a => a.StaffId == staff.StaffId)
                    .OrderByDescending(a => a.AssignmentId)
                    .Select(a => a.Status.ToString())
                    .FirstOrDefault()

            })
            .ToListAsync();
        return Ok(new
        {
            WeekStart = monday.ToString("yyyy-MM-dd"),
            WeekLabel = $"{monday:dd MMM} - {friday:dd MMM yyyy}",
            StaffId = staff.StaffId,
            StaffName = $"{staff.FirstName} {staff.LastName}",
            Shifts = shifts
        });
    }
}
