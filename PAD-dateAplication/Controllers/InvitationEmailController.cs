using System.Net;
using System.Net.Mail;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace PAD_dateAplication.Controllers;

[ApiController]
[Route("api/invitations")]
public sealed class InvitationEmailController(IConfiguration configuration, ILogger<InvitationEmailController> logger) : ControllerBase
{
    [HttpPost("email")]
    [EnableRateLimiting("invitation-email")]
    public async Task<IActionResult> SendEmail([FromBody] InvitationEmailRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.To) || request.To.Length > 254 ||
            string.IsNullOrWhiteSpace(request.Heading) || request.Heading.Length > 140 ||
            request.Description?.Length > 500 || request.Category?.Length > 40 ||
            request.Date?.Length > 80 || request.Time?.Length > 80 ||
            request.Choices is null or { Count: 0 or > 12 } ||
            request.Choices.Any(choice => string.IsNullOrWhiteSpace(choice) || choice.Length > 50))
        {
            return BadRequest(new { message = "Please check the email address and invitation details." });
        }

        MailAddress recipient;
        try
        {
            recipient = new MailAddress(request.To.Trim());
            if (!string.Equals(recipient.Address, request.To.Trim(), StringComparison.OrdinalIgnoreCase))
                return BadRequest(new { message = "Enter one valid email address." });
        }
        catch (FormatException)
        {
            return BadRequest(new { message = "Enter one valid email address." });
        }

        var host = configuration["Email:Host"];
        var senderAddress = configuration["Email:FromAddress"];
        var username = configuration["Email:Username"];
        var password = configuration["Email:Password"];
        senderAddress = string.IsNullOrWhiteSpace(senderAddress) ? username : senderAddress;
        if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(senderAddress) ||
            string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password) ||
            !int.TryParse(configuration["Email:Port"], out var port) || port is < 1 or > 65535)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                new { message = "Email sending is not configured yet. Add the SMTP settings and try again." });
        }

        MailAddress sender;
        try { sender = new MailAddress(senderAddress, configuration["Email:FromName"] ?? "Only Us"); }
        catch (FormatException)
        {
            logger.LogError("The configured sender email address is invalid.");
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                new { message = "The email sender is not configured correctly." });
        }

        var heading = request.Heading.Trim().Replace('\r', ' ').Replace('\n', ' ');
        var body = $"{heading}\n\n{request.Description?.Trim()}\n\n" +
                   $"Category: {request.Category?.Trim()}\n" +
                   $"Chosen: {string.Join(", ", request.Choices)}\n" +
                   $"Date: {request.Date?.Trim()}\nTime: {request.Time?.Trim()}\n\nMade with love ♥";

        using var message = new MailMessage(sender, recipient)
        {
            Subject = heading,
            Body = body,
            IsBodyHtml = false
        };
        using var smtp = new SmtpClient(host, port)
        {
            EnableSsl = true,
            UseDefaultCredentials = false,
            Credentials = new NetworkCredential(username, password),
            Timeout = 15000
        };

        try
        {
            await smtp.SendMailAsync(message, cancellationToken);
            return Ok(new { message = "Invitation email sent successfully." });
        }
        catch (SmtpException exception)
        {
            logger.LogError(exception, "SMTP rejected an invitation email.");
            return StatusCode(StatusCodes.Status502BadGateway,
                new { message = "The email service could not send the invitation. Check its SMTP settings and try again." });
        }
    }
}

public sealed class InvitationEmailRequest
{
    public string? To { get; init; }
    public string? Heading { get; init; }
    public string? Description { get; init; }
    public string? Category { get; init; }
    public List<string>? Choices { get; init; }
    public string? Date { get; init; }
    public string? Time { get; init; }
}
