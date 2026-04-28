using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vikar.Api.Models;

namespace Vikar.Api.Data.Configurations;

public class AbsenceConfiguration : IEntityTypeConfiguration<Absence>
{
    public void Configure(EntityTypeBuilder<Absence> builder)
    {
        builder.ToTable("absence");

        builder.HasKey(a => a.AbsenceId);

        builder.Property(a => a.AbsenceId)
            .HasColumnName("absence_id");

        builder.Property(a => a.StaffId)
            .HasColumnName("staff_id");

        builder.Property(a => a.ReceivedBy)
            .HasColumnName("received_by");
        
        builder.Property(a => a.Reason)
            .HasColumnName("reason")
            .HasConversion<string>()
            .HasMaxLength(30)
            .IsRequired();

        builder.Property(a => a.Status)
            .HasColumnName("status")
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        builder.Property(a => a.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();
        
        builder.Property(a => a.ReviewedAt)
            .HasColumnName("reviewed_at");

        
        builder.Property(a => a.FirstAbsenceDate)
            .HasColumnName("first_absence_date");
        
        builder.Property(a => a.LastAbsenceDate)
            .HasColumnName("last_absence_date");

        builder.Property(a => a.Comment)
            .HasColumnName("comment");
        
        builder.HasOne(a => a.Staff)
            .WithMany(s => s.Absences)
            .HasForeignKey(a => a.StaffId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.HasOne(a => a.ReceivedByStaff)
            .WithMany()
            .HasForeignKey(a => a.ReceivedBy)
            .OnDelete(DeleteBehavior.Restrict); 
    }
}