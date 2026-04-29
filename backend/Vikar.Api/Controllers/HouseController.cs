using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Data;
using Vikar.Api.DTOs.Houses;
using Vikar.Api.Models;

namespace Vikar.Api.Controllers;


[ApiController]
[Route("houses")]
[Authorize(Roles = "Admin")]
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
        var houses = await _context.Houses.ToListAsync();
        return Ok(houses.Select(h => new HouseDto
        {
            HouseId = h.HouseId,
            HouseName = h.HouseName,
            Area = h.Area,
            Children = h.Children,
            Norm = h.Norm
        }));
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

        var result = new HouseDto
        {
            HouseId = house.HouseId,
            HouseName = house.HouseName,
            Area = house.Area,
            Children = house.Children,
            Norm = house.Norm
        };

        return Created($"/houses/{house.HouseId}", result);
    }

    // PUT /houses/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult> Update(int id, CreateHouseDto dto)
    {
        var house = await _context.Houses.FindAsync(id);
        if (house == null)
            return NotFound();

        house.HouseName = dto.HouseName;
        house.Area = dto.Area;
        house.Children = dto.Children;
        house.Norm = dto.Norm;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    // DELETE /houses/{id}
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var house = await _context.Houses.FindAsync(id);
        if (house == null)
            return NotFound();

        _context.Houses.Remove(house);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
