using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vikar.Api.Models;

namespace Vikar.Api.Data.Configurations;

public class WorkingHourConfiguration : IEntityTypeConfiguration<WorkingHour>
{
    public void Configure(EntityTypeBuilder<WorkingHour> builder)
    {
        builder.ToTable("working_hours");

        builder.HasKey(w => w.HoursId);

        builder.Property(w => w.HoursId)
            .HasColumnName("hours_id");

        builder.Property(w => w.HouseId)
            .HasColumnName("house_id");
        
        builder.Property(w => w.WeekDay)
            .HasColumnName("week_day");
        
        builder.Property(w => w.StartWork)
            .HasColumnName("start_work");
        
        builder.Property(w => w.EndWork)
            .HasColumnName("end_work");
        
        builder.Property(w => w.IsOpen)
            .HasColumnName("is_open");

        builder.HasOne(w => w.House)
            .WithMany(h => h.WorkingHours)
            .HasForeignKey(w => w.HouseId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}