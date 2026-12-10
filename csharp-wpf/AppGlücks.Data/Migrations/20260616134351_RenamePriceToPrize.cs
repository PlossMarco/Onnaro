 using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AppGluecks.Data.Migrations
{
    /// <inheritdoc />
    public partial class RenamePriceToPrize : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Price",
                table: "Pots",
                newName: "Prize");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Prize",
                table: "Pots",
                newName: "Price");
        }
    }
}
