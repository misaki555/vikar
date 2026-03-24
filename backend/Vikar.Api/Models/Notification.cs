namespace Vikar.Api.Models;

public class Notification
{
    public int NotificationId { get; set; }
    public int RecipientId { get; set; }
    public int? ShiftId { get; set; }
    public string Message { get; set; } = null!;
    public NotificationType Type { get; set; }
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }

    public Staff Recipient { get; set; } = null!;
    public Shift? Shift { get; set; }
}