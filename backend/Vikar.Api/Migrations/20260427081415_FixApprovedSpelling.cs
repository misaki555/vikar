using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Vikar.Api.Migrations
{
    /// <inheritdoc />
    public partial class FixApprovedSpelling : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                "UPDATE absence SET status = 'Approved' WHERE status = 'Aproved';");

        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {

        }
    }
}
