using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Vikar.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddAbsenceApprovalFlow : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<int>(
                name: "received_by",
                table: "absence",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AlterColumn<string>(
                name: "reason",
                table: "absence",
                type: "character varying(30)",
                maxLength: 30,
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AddColumn<DateTime>(
                name: "created_at",
                table: "absence",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: "NOW()");

            migrationBuilder.AddColumn<DateTime>(
                name: "reviewed_at",
                table: "absence",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "status",
                table: "absence",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Pending");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "created_at",
                table: "absence");

            migrationBuilder.DropColumn(
                name: "reviewed_at",
                table: "absence");

            migrationBuilder.DropColumn(
                name: "status",
                table: "absence");

            migrationBuilder.AlterColumn<int>(
                name: "received_by",
                table: "absence",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "reason",
                table: "absence",
                type: "integer",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(30)",
                oldMaxLength: 30);
        }
    }
}
