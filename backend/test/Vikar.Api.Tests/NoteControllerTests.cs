using Xunit;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Controllers;
using Vikar.Api.Data;
using Vikar.Api.Models;

namespace Vikar.Api.Tests.Controllers;

public class NoteControllerTests
{
    private AppDbContext GetDb(string name)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(name)
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task UpsertNote_ReturnsBadRequest_WhenDateIsInvalid()
    {
        var db = GetDb("Note_BadDate");
        var controller = new NoteController(db);

        var result = await controller.UpsertNote(new UpsertNoteDto
        {
            HouseId = 1,
            Date = "not-a-date",
            Note = "Hello"
        });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task UpsertNote_ReturnsNotFound_WhenHouseDoesNotExist()
    {
        var db = GetDb("Note_HouseNotFound");
        var controller = new NoteController(db);

        var result = await controller.UpsertNote(new UpsertNoteDto
        {
            HouseId = 999,
            Date = "2026-04-21",
            Note = "Hello"
        });

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task UpsertNote_CreatesNewNote_WhenNoneExists()
    {
        var db = GetDb("Note_Create");
        var house = new House { HouseName = "Sunshine", Area = "North", Children = 10, Norm = 4 };
        db.Houses.Add(house);
        await db.SaveChangesAsync();

        var controller = new NoteController(db);
        var result = await controller.UpsertNote(new UpsertNoteDto
        {
            HouseId = house.HouseId,
            Date = "2026-04-21",
            Note = "Test note"
        });

        Assert.IsType<OkObjectResult>(result);
        Assert.Equal(1, db.HouseNotes.Count());
        Assert.Equal("Test note", db.HouseNotes.First().Note);
    }

    [Fact]
    public async Task UpsertNote_UpdatesExistingNote()
    {
        var db = GetDb("Note_Update");
        var house = new House { HouseName = "Sunshine", Area = "North", Children = 10, Norm = 4 };
        db.Houses.Add(house);
        await db.SaveChangesAsync();

        var note = new HouseNote
        {
            HouseId = house.HouseId,
            Date = new DateOnly(2026, 4, 21),
            Note = "Old note"
        };
        db.HouseNotes.Add(note);
        await db.SaveChangesAsync();

        var controller = new NoteController(db);
        var result = await controller.UpsertNote(new UpsertNoteDto
        {
            HouseId = house.HouseId,
            Date = "2026-04-21",
            Note = "Updated note"
        });

        Assert.IsType<OkObjectResult>(result);
        Assert.Equal("Updated note", db.HouseNotes.First().Note);
    }

    [Fact]
    public async Task UpsertNote_DeletesNote_WhenEmptyNoteProvided()
    {
        var db = GetDb("Note_Delete");
        var house = new House { HouseName = "Sunshine", Area = "North", Children = 10, Norm = 4 };
        db.Houses.Add(house);
        await db.SaveChangesAsync();

        db.HouseNotes.Add(new HouseNote
        {
            HouseId = house.HouseId,
            Date = new DateOnly(2026, 4, 21),
            Note = "To be deleted"
        });
        await db.SaveChangesAsync();

        var controller = new NoteController(db);
        var result = await controller.UpsertNote(new UpsertNoteDto
        {
            HouseId = house.HouseId,
            Date = "2026-04-21",
            Note = ""  // empty = delete
        });

        Assert.IsType<OkObjectResult>(result);
        Assert.Equal(0, db.HouseNotes.Count());
    }
}
