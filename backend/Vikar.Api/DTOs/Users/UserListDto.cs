namespace Vikar.Api.DTOs.Users;

public class UserListDto
{
    public string Id { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string Role { get; set; } = null!;
    public bool IsActive { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public int? HouseId { get; set; }
    public string? HouseName { get; set; }
    public int? ContractHours { get; set; }
}
