using Vikar.Api.Models;

namespace Vikar.Api.DTOs.Absences;

public class CreateAbsenceRequestDto
{
    public AbsenceReason Reason { get; set; }

    //Format: "2026-04-25"
    public string FirstAbsenceDate { get; set; } = "";

    //Optional (for ferie/flere dage)
    public string? LastAbsenceDate { get; set; }

    public string? Comment { get; set; }
}