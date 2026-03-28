using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vikar.Api.Models;

namespace Vikar.Api.Data.Configurations;

public class NotificationConfiguration : IEntityTypeConfiguration<Notification>
{
    public void Configure(EntityTypeBuilder<Notification> builder)
    {
        builder.ToTable("notification");

        builder.HasKey(n => n.NotificationId);

        builder.Property(n => n.NotificationId)
            .HasColumnName("notification_id");
        
        builder.Property(n => n.RecipientId)
            .HasColumnName("recipient_id");

        builder.Property(n => n.ShiftId)
            .HasColumnName("shift_id");
        
        builder.Property(n => n.ShiftId)
            .HasColumnName("message")
            .IsRequired();
        
        builder.Property(n => n.Type)
            .HasColumnName("type");
        
        builder.Property(n => n.IsRead)
            .HasColumnName("is_read");
        
        builder.Property(n => n.CreatedAt)
            .HasColumnName("created_at");
        
        builder.HasOne(n => n.Recipient)
            .WithMany(s => s.Notifications)
            .HasForeignKey(n => n.RecipientId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.HasOne(n => n.Shift)
            .WithMany(s => s.Notifications)
            .HasForeignKey(n => n.ShiftId)
            .OnDelete(DeleteBehavior.SetNull);

    }
}