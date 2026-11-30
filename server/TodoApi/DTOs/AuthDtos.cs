using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs;

public record RegisterRequest(
    [Required, EmailAddress, MaxLength(150)] string Email,
    [Required, MinLength(2), MaxLength(100)] string DisplayName,
    [Required, MinLength(8), MaxLength(100)] string Password
);

public record LoginRequest(
    [Required, EmailAddress, MaxLength(150)] string Email,
    [Required, MinLength(1), MaxLength(100)] string Password
);

public record AuthResponse(
    string Token,
    string UserId,
    string Email,
    string DisplayName,
    DateTime ExpiresAt
);