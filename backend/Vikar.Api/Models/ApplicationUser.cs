using Microsoft.AspNetCore.Identity;
using NetTopologySuite.Geometries.Implementation;

namespace Vikar.Api.Models;

public class ApplicationUser : IdentityUser
{
    public Staff? Staff { get; set; }
}