
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;

namespace SmartPark
{
    public static class AuthEndpoints
    {
        public static void MapAuthEndpoints(this WebApplication app)
        {
            // REGISTER
            app.MapPost("/api/auth/register", async (RegisterRequest request, UserManager manager) =>
            {
                if (string.IsNullOrWhiteSpace(request.FullName) ||
                    string.IsNullOrWhiteSpace(request.Username) ||
                    string.IsNullOrWhiteSpace(request.Email) ||
                    string.IsNullOrWhiteSpace(request.Password))
                {
                    return Results.BadRequest(new { message = "All fields are required." });
                }

                if (request.Password.Length < 8)
                {
                    return Results.BadRequest(new { message = "Password must be at least 8 characters." });
                }

                var user = new User
                {
                    FullName = request.FullName.Trim(),
                    Username = request.Username.Trim(),
                    Email = request.Email.Trim(),
                    PasswordHash = PasswordHelper.HashPassword(request.Password),
                    Role = "Client",
                    Status = "Active"
                };

                bool added = await manager.AddAsync(user);

                if (!added)
                {
                    return Results.Conflict(new { message = "Username or email already exists." });
                }

                return Results.Ok(new
                {
                    message = "Registration successful.",
                    user = new
                    {
                        user.Id,
                        user.FullName,
                        user.Username,
                        user.Email,
                        user.Role,
                        user.Status
                    }
                });
            });

            // LOGIN
            app.MapPost("/api/auth/login", async (LoginRequest request, UserManager manager) =>
            {
                if (string.IsNullOrWhiteSpace(request.Username) ||
                    string.IsNullOrWhiteSpace(request.Password))
                {
                    return Results.BadRequest(new { message = "Username and password are required." });
                }

                var user = await manager.FindByUsernameAsync(request.Username.Trim());

                if (user == null ||
                    !PasswordHelper.VerifyPassword(request.Password, user.PasswordHash))
                {
                    return Results.Unauthorized();
                }

                if (user.Status != "Active")
                {
                    return Results.BadRequest(new { message = "This account is inactive." });
                }

                string token = AuthSessionManager.Create(user.Username);

                return Results.Ok(new
                {
                    message = "Login successful.",
                    token,
                    user = new
                    {
                        user.Id,
                        user.FullName,
                        user.Username,
                        user.Email,
                        user.Role,
                        user.Status
                    }
                });
            });

            // GET ALL USERS - ADMIN ONLY
            app.MapGet("/api/auth/users", async (HttpRequest request, UserManager manager) =>
            {
                string token = request.Headers.Authorization.ToString()
                    .Replace("Bearer ", "");

                string? username = AuthSessionManager.GetUsername(token);

                if (username == null)
                    return Results.Unauthorized();

                var admin = await manager.FindByUsernameAsync(username);

                if (admin == null || admin.Role != "Admin" || admin.Status != "Active")
                    return Results.Forbid();

                var users = await manager.GetAllAsync();

                return Results.Ok(users.Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Username,
                    u.Email,
                    u.Role,
                    u.Status
                }));
            });

            // DELETE USER - ADMIN ONLY
            app.MapDelete("/api/auth/users/{id}", async (string id, HttpRequest request, UserManager manager) =>
            {
                string token = request.Headers.Authorization.ToString()
                    .Replace("Bearer ", "");

                string? username = AuthSessionManager.GetUsername(token);

                if (username == null)
                    return Results.Unauthorized();

                var admin = await manager.FindByUsernameAsync(username);

                if (admin == null || admin.Role != "Admin" || admin.Status != "Active")
                    return Results.Forbid();

                var target = (await manager.GetAllAsync())
                    .FirstOrDefault(u => u.Id == id);

                if (target == null)
                    return Results.NotFound(new { message = "User not found." });

                if (target.Role == "Admin")
                    return Results.BadRequest(new { message = "Admin accounts cannot be deleted here." });

                bool deleted = await manager.DeleteAsync(id);

                return deleted
                    ? Results.Ok(new { message = "User deleted successfully." })
                    : Results.NotFound(new { message = "User not found." });
            });
        }
    }
}
