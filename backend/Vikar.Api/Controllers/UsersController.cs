using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Data;
using Vikar.Api.DTOs.Users;
using Vikar.Api.Models;

namespace Vikar.Api.Controllers;

[ApiController]
[Route("users")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly UserManager<User> _userManager;
    private readonly AppDbContext _context;

    public UsersController(UserManager<User> userManager, AppDbContext context)
    {
        _userManager = userManager;
        _context = context;
    }

    // GET /users/me
    [HttpGet("me")]
    public async Task<ActionResult> GetMe()
    {
        var user = await _userManager.GetUserAsync(User);

        if (user == null)
            return Unauthorized();

        var staff = await _context.Staff
            .FirstOrDefaultAsync(s => s.UserId == user.Id);

        if (staff == null)
            return NotFound("Staff record not found");

        var roles = await _userManager.GetRolesAsync(user);

        return Ok(new
        {
            user.Id,
            user.Email,
            firstName = staff.FirstName,
            lastName = staff.LastName,
            displayName = $"{staff.FirstName} {staff.LastName}",
            role = roles.FirstOrDefault() ?? "Unknown"
        });
    }

    // GET /users
    [HttpGet]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult<IEnumerable<UserListDto>>> GetAll()
    {
        var users = await _userManager.Users
            .Where(u => u.UserName != "admin@vikar.dk")
            .ToListAsync();

        var staffRecords = await _context.Staff
            .Include(s => s.House)
            .ToListAsync();

        var result = new List<UserListDto>();

        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);
            var staff = staffRecords.FirstOrDefault(s => s.UserId == user.Id);

            result.Add(new UserListDto
            {
                Id = user.Id,
                Email = user.Email!,
                Role = roles.FirstOrDefault() ?? "Unknown",
                IsActive = user.IsActive,
                FirstName = staff?.FirstName,
                LastName = staff?.LastName,
                HouseId = staff?.HouseId,
                HouseName = staff?.House?.HouseName,
                ContractHours = staff?.ContractHours
            });
        }

        return Ok(result);
    }

    // PUT /users/{id}
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> Update(string id, UpdateUserDto dto)
    {
        var user = await _userManager.FindByIdAsync(id);

        if (user == null)
            return NotFound();

        var staff = await _context.Staff.FirstOrDefaultAsync(s => s.UserId == id);

        if (staff == null)
            return NotFound("Staff record not found");

        staff.FirstName = dto.FirstName ?? staff.FirstName;
        staff.LastName = dto.LastName ?? staff.LastName;
        staff.HouseId = dto.HouseId;
        if (dto.ContractHours.HasValue) staff.ContractHours = dto.ContractHours.Value;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE /users/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> Delete(string id)
    {
        var user = await _userManager.FindByIdAsync(id);

        if (user == null)
            return NotFound();

        var staff = await _context.Staff.FirstOrDefaultAsync(s => s.UserId == id);

        if (staff != null)
        {
            _context.Staff.Remove(staff);
            await _context.SaveChangesAsync();
        }

        var result = await _userManager.DeleteAsync(user);

        if (!result.Succeeded)
            return BadRequest(result.Errors);

        return NoContent();
    }

    // GET /users/stats
    [HttpGet("stats")]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> GetStats()
    {
        var users = await _userManager.Users.ToListAsync();

        int staffCount = 0;
        int subCount = 0;

        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);

            if (roles.Contains("Staff"))
                staffCount++;

            if (roles.Contains("Substitute"))
                subCount++;
        }

        return Ok(new
        {
            houses = await _context.Houses.CountAsync(),
            staff = staffCount,
            subs = subCount
        });
    }
}