using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Vikar.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddBaseHoursAndManualOverride : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<TimeOnly>(
                name: "BaseEndWork",
                table: "staff",
                type: "time without time zone",
                nullable: false,
                defaultValue: new TimeOnly(0, 0, 0));

            migrationBuilder.AddColumn<TimeOnly>(
                name: "BaseStartWork",
                table: "staff",
                type: "time without time zone",
                nullable: false,
                defaultValue: new TimeOnly(0, 0, 0));

            migrationBuilder.AddColumn<bool>(
                name: "ManualOverride",
                table: "shift",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BaseEndWork",
                table: "staff");

            migrationBuilder.DropColumn(
                name: "BaseStartWork",
                table: "staff");

            migrationBuilder.DropColumn(
                name: "ManualOverride",
                table: "shift");
        }
    }
}
