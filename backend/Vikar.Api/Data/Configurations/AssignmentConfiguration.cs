using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vikar.Api.Models;

namespace Vikar.Api.Data.Configurations;

public class AssignmentConfiguration : IEntityTypeConfiguration<Assignment>
{
    public void Configure(EntityTypeBuilder<Assignment> builder)
    {
        builder.ToTable("assignment");

        builder.HasKey(a => a.AssignmentId);

        builder.Property(a => a.AssignmentId)
            .HasColumnName("assignment_id");
        
        builder.Property(a => a.ShiftId)
            .HasColumnName("shift_id");
        
        builder.Property(a => a.StaffId)
            .HasColumnName("staff_id");
        
        builder.Property(a => a.StartTime)
            .HasColumnName("start_tiem");
        
        builder.Property(a => a.EndTime)
            .HasColumnName("end_time");
        
        builder.Property(a => a.Status)
            .HasColumnName("status");
        
        builder.Property(a => a.IsLocked)
            .HasColumnName("is_locked");
        
        builder.Property(a => a.IsVisit)
            .HasColumnName("is_visit");
        
        builder.HasOne(a => a.Shift)
            .WithMany(s => s.Assugnments)
            .HasForeignKey(a => a.ShiftId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.HasOne(a => a.Staff)
            .WithMany(s => s.Assignments)
            .HasForeignKey(a => a.StaffId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}