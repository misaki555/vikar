namespace Vikar.Api.DTOs.Users;

public class UpdateUserDto
{
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public int? HouseId { get; set; }
    public int? ContractHours { get; set; }
}
