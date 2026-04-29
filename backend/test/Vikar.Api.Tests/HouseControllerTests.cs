using Xunit;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vikar.Api.Controllers;
using Vikar.Api.Data;
using Vikar.Api.Models;
using Vikar.Api.DTOs.Houses;

namespace Vikar.Api.Tests.Controllers;

public class HouseControllerTests
{
    private AppDbContext GetDb(string name)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(name)
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task GetAll_ReturnsAllHouses()
    {
        var db = GetDb("House_GetAll");
        db.Houses.AddRange(
            new House { HouseName = "Sunshine", Area = "North", Children = 10, Norm = 4 },
            new House { HouseName = "Rainbow", Area = "South", Children = 8, Norm = 4 }
        );
        await db.SaveChangesAsync();

        var controller = new HouseController(db);
        var result = await controller.GetAll();

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var houses = Assert.IsAssignableFrom<IEnumerable<House>>(ok.Value);
        Assert.Equal(2, houses.Count());
    }

    [Fact]
    public async Task Create_AddsHouseAndReturnsCreated()
    {
        var db = GetDb("House_Create");
        var controller = new HouseController(db);

        var dto = new CreateHouseDto
        {
            HouseName = "Bluebells",
            Area = "East",
            Children = 12,
            Norm = 4
        };

        var result = await controller.Create(dto);

        Assert.IsType<CreatedResult>(result);
        Assert.Equal(1, db.Houses.Count());
        Assert.Equal("Bluebells", db.Houses.First().HouseName);
    }

    [Fact]
    public async Task Update_ReturnsNotFound_WhenHouseDoesNotExist()
    {
        var db = GetDb("House_Update_NotFound");
        var controller = new HouseController(db);

        var result = await controller.Update(999, new CreateHouseDto
        {
            HouseName = "X",
            Area = "Y",
            Children = 1,
            Norm = 1
        });

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Update_UpdatesHouse_WhenFound()
    {
        var db = GetDb("House_Update_Found");
        var house = new House { HouseName = "Old", Area = "West", Children = 5, Norm = 3 };
        db.Houses.Add(house);
        await db.SaveChangesAsync();

        var controller = new HouseController(db);
        var result = await controller.Update(house.HouseId, new CreateHouseDto
        {
            HouseName = "New",
            Area = "East",
            Children = 10,
            Norm = 5
        });

        Assert.IsType<NoContentResult>(result);
        var updated = await db.Houses.FindAsync(house.HouseId);
        Assert.Equal("New", updated!.HouseName);
        Assert.Equal(10, updated.Children);
    }

    [Fact]
    public async Task Delete_ReturnsNotFound_WhenHouseDoesNotExist()
    {
        var db = GetDb("House_Delete_NotFound");
        var controller = new HouseController(db);

        var result = await controller.Delete(999);

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Delete_RemovesHouse_WhenFound()
    {
        var db = GetDb("House_Delete_Found");
        var house = new House { HouseName = "ToDelete", Area = "X", Children = 1, Norm = 1 };
        db.Houses.Add(house);
        await db.SaveChangesAsync();

        var controller = new HouseController(db);
        var result = await controller.Delete(house.HouseId);

        Assert.IsType<NoContentResult>(result);
        Assert.Equal(0, db.Houses.Count());
    }
}
