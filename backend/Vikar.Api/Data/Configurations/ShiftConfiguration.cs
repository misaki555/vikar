using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vikar.Api.Models;

namespace Vikar.Api.Data.Configurations;

public class ShiftConfiguration : IEntityTypeConfiguration<Shift>
{
    public void Configure(EntityTypeBuilder<Shift> builder)
    {
        builder.ToTable("shift");

        builder.HasKey(s => s.ShiftId);

        builder.Property(s => s.ShiftId)
            .HasColumnName("shift_id");
        
        builder.Property(s => s.HouseId)
            .HasColumnName("house_id");
        
        builder.Property(s => s.Date)
            .HasColumnName("date");
        
        builder.Property(s => s.StartWork)
            .HasColumnName("start_work");
        
        builder.Property(s => s.EndWork)
            .HasColumnName("end_work");
        
        builder.Property(s => s.ShiftOwnerId)
            .HasColumnName("shift_owner_id");
        
        builder.Property(s => s.Status)
            .HasColumnName("status");
        
        builder.Property(s => s.Urgency)
            .HasColumnName("urgency");
        
        builder.Property(s => s.UrgencyOverride)
            .HasColumnName("urgency_override");
        
        builder.Property(s => s.ShiftType)
            .HasColumnName("shift_type");
        
        builder.Property(s => s.WorkersCount)
            .HasColumnName("workers_count");
        
        builder.Property(s => s.NormCount)
            .HasColumnName("norm_count");
        
        builder.Property(s => s.Note)
            .HasColumnName("note");
        
        builder.HasOne(s => s.House)
            .WithMany(h => h.Shifts)
            .HasForeignKey(s => s.HouseId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.HasOne(s => s.ShiftOwner)
            .WithMany(st => st.OwnedShifts)
            .HasForeignKey(s => s.ShiftOwnerId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}