using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vikar.Api.Models;

namespace Vikar.Api.Data.Configurations;

public class AvailabilityConfiguration : IEntityTypeConfiguration<Availability>
{
    public void Configure(EntityTypeBuilder<Availability> builder)
    {
        builder.ToTable("availability");

        builder.HasKey(a => a.AvailabilityId);

        builder.Property(a => a.AvailabilityId)
            .HasColumnName("availability_id");

        builder.Property(a => a.StaffId)
            .HasColumnName("staff_id");
        
        builder.Property(a => a.Date)
            .HasColumnName("date");
        
        builder.Property(a => a.Status)
            .HasColumnName("status");

        builder.HasOne(a => a.Staff)
            .WithMany(s => s.Availabilities)
            .HasForeignKey(a => a.StaffId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}