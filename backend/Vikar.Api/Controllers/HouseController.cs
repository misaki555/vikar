using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Data;
using Vikar.Api.DTOs.Houses;
using Vikar.Api.Models;

namespace Vikar.Api.Controllers;

[ApiController]
[Route("houses")]
[Authorize(Roles = "Admin,Supervisor")]
public class HouseController : ControllerBase
{
    private readonly AppDbContext _context;

    public HouseController(AppDbContext context)
    {
        _context = context;
    }

    // GET /houses
    [HttpGet]
    public async Task<ActionResult<IEnumerable<HouseDto>>> GetAll()
    {
        var houses = await _context.Houses
            .Include(h => h.WorkingHours)
            .ToListAsync();

        return Ok(houses.Select(h => ToDto(h)));
    }

    // POST /houses
    [HttpPost]
    public async Task<ActionResult<HouseDto>> Create(CreateHouseDto dto)
    {
        var house = new House
        {
            HouseName = dto.HouseName,
            Area = dto.Area,
            Children = dto.Children,
            Norm = dto.Norm
        };

        _context.Houses.Add(house);
        await _context.SaveChangesAsync();

        foreach (var wh in dto.WorkingHours)
        {
            if (!Enum.TryParse<WeekDay>(wh.WeekDay, out var day)) continue;
            _context.WorkingHours.Add(new WorkingHour
            {
                HouseId = house.HouseId,
                WeekDay = day,
                StartWork = TimeOnly.ParseExact(wh.StartWork, "HH\\:mm"),
                EndWork = TimeOnly.ParseExact(wh.EndWork, "HH\\:mm"),
                IsOpen = wh.IsOpen
            });
        }
        await _context.SaveChangesAsync();

        var created = await _context.Houses.Include(h => h.WorkingHours).FirstAsync(h => h.HouseId == house.HouseId);
        return Created($"/houses/{house.HouseId}", ToDto(created));
    }

    // PUT /houses/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult> Update(int id, CreateHouseDto dto)
    {
        var house = await _context.Houses.Include(h => h.WorkingHours).FirstOrDefaultAsync(h => h.HouseId == id);
        if (house == null) return NotFound();

        house.HouseName = dto.HouseName;
        house.Area = dto.Area;
        house.Children = dto.Children;
        house.Norm = dto.Norm;

        foreach (var wh in dto.WorkingHours)
        {
            if (!Enum.TryParse<WeekDay>(wh.WeekDay, out var day)) continue;
            var existing = house.WorkingHours.FirstOrDefault(x => x.WeekDay == day);
            if (existing != null)
            {
                existing.StartWork = TimeOnly.ParseExact(wh.StartWork, "HH\\:mm");
                existing.EndWork = TimeOnly.ParseExact(wh.EndWork, "HH\\:mm");
                existing.IsOpen = wh.IsOpen;
            }
            else
            {
                _context.WorkingHours.Add(new WorkingHour
                {
                    HouseId = house.HouseId,
                    WeekDay = day,
                    StartWork = TimeOnly.ParseExact(wh.StartWork, "HH\\:mm"),
                    EndWork = TimeOnly.ParseExact(wh.EndWork, "HH\\:mm"),
                    IsOpen = wh.IsOpen
                });
            }
        }

        await _context.SaveChangesAsync();
        return NoContent();
    }

    // DELETE /houses/{id}
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var house = await _context.Houses.FindAsync(id);
        if (house == null) return NotFound();

        _context.Houses.Remove(house);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    private static HouseDto ToDto(House h) => new()
    {
        HouseId = h.HouseId,
        HouseName = h.HouseName,
        Area = h.Area,
        Children = h.Children,
        Norm = h.Norm,
        WorkingHours = h.WorkingHours.Select(wh => new OpenHoursDto
        {
            WeekDay = wh.WeekDay.ToString(),
            StartWork = wh.StartWork.ToString("HH\\:mm"),
            EndWork = wh.EndWork.ToString("HH\\:mm"),
            IsOpen = wh.IsOpen
        }).OrderBy(wh => wh.WeekDay).ToList()
    };

    // PATCH /houses/{id}
    // Only updates Children and Norm — used by the schedule grid supervisor view
    [HttpPatch("{id}")]
    public async Task<ActionResult> PatchHouse(int id, [FromBody] PatchHouseDto dto)
    {
        var house = await _context.Houses.FindAsync(id);
        if (house == null) return NotFound();

        if (dto.Children.HasValue)
        {
            if (dto.Children.Value < 0) return BadRequest("Children cannot be negative");
            house.Children = dto.Children.Value;
        }

        if (dto.Norm.HasValue)
        {
            if (dto.Norm.Value < 1) return BadRequest("Norm must be at least 1");
            house.Norm = dto.Norm.Value;
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "House updated" });
    }
}
