namespace Vikar.Api.Services;

public interface INterfaceEmailService
{
    Task SendEmailAsync(string toEmail, string subject, string htmlBody);
}