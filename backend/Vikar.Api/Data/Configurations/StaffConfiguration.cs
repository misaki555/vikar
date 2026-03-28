using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vikar.Api.Models;

namespace Vikar.Api.Data.Configurations;

public class StaffConfiguration : IEntityTypeConfiguration<Staff>
{
    public void Configure(EntityTypeBuilder<Staff> builder)
    {
        builder.ToTable("staff");

        builder.HasKey(s => s.StaffId);

        builder.Property(s => s.StaffId).HasColumnName("staff_id");

        builder.Property(s => s.UserId)
            .HasColumnName("user_id")
            .IsRequired();

        builder.Property(s => s.FirstName)
            .HasColumnName("first_name")
            .IsRequired();

        builder.Property(s => s.LastName)
            .HasColumnName("last_name")
            .IsRequired();

        builder.Property(s => s.ContractHours)
            .HasColumnName("contract_hours");
        
        builder.Property(s => s.HouseId)
            .HasColumnName("house_id");

        builder.HasOne(s => s.User)
            .WithOne(u => u.Staff)
            .HasForeignKey<Staff>(s => s.UserId) 
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.HasOne(s => s.House)
            .WithMany(h => h.StaffMembers)
            .HasForeignKey(s => s.HouseId)
            .OnDelete(DeleteBehavior.SetNull);
            
    }
}