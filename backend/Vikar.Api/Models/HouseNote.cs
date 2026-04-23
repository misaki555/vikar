namespace Vikar.Api.Models;

public class HouseNote
{
    public int HouseNoteId { get; set; }
    public int HouseId { get; set; }
    public DateOnly Date { get; set; }
    public string Note { get; set; } = "";

    public House House { get; set; } = null!;
}
