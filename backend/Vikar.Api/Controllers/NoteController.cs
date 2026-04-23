using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Data;
using Vikar.Api.Models;

namespace Vikar.Api.Controllers;

[ApiController]
[Route("notes")]
[Authorize]
public class NoteController : ControllerBase
{
    private readonly AppDbContext _db;

    public NoteController(AppDbContext db)
    {
        _db = db;
    }

    // POST /notes
    // Creates or updates a note for a house on a specific date
    [HttpPost]
    [Authorize(Roles = "Admin,Supervisor")]
    public async Task<ActionResult> UpsertNote([FromBody] UpsertNoteDto dto)
    {
        if (!DateOnly.TryParse(dto.Date, out var date))
            return BadRequest("Date must be yyyy-MM-dd");

        var house = await _db.Houses.FindAsync(dto.HouseId);
        if (house == null) return NotFound("House not found");

        // Find existing note or create new one
        var existing = await _db.HouseNotes
            .FirstOrDefaultAsync(n => n.HouseId == dto.HouseId && n.Date == date);

        if (existing != null)
        {
            if (string.IsNullOrWhiteSpace(dto.Note))
            {
                // Empty note — delete it
                _db.HouseNotes.Remove(existing);
            }
            else
            {
                existing.Note = dto.Note;
            }
        }
        else if (!string.IsNullOrWhiteSpace(dto.Note))
        {
            _db.HouseNotes.Add(new HouseNote
            {
                HouseId = dto.HouseId,
                Date = date,
                Note = dto.Note,
            });
        }

        await _db.SaveChangesAsync();
        return Ok(new { message = "Note saved" });
    }
}

public class UpsertNoteDto
{
    public int HouseId { get; set; }
    public string Date { get; set; } = ""; // "2026-04-20"
    public string Note { get; set; } = "";
}
