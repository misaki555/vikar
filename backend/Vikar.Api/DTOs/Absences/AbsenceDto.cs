namespace Vikar.Api.DTOs.Absences;

// Request DTO for creating an absence
public class CreateAbsenceDto
{
    public int StaffId { get; set; }
    public string Date { get; set; } = ""; // "2026-04-21"
    public bool IsFullDay { get; set; } = true;
    public string? Comment { get; set; }
}

// Response DTO for available substitutes
public class AvailableSubDto
{
    public int StaffId { get; set; }
    public string Name { get; set; } = "";
}
