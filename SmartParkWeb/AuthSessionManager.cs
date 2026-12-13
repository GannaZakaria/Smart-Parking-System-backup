
using System.Collections.Concurrent;
using System.Security.Cryptography;

namespace SmartPark
{
    public static class AuthSessionManager
    {
        private static readonly ConcurrentDictionary<string, (string Username, DateTime ExpiresAt)> Sessions = new();

        public static string Create(string username)
        {
            string token = Convert.ToBase64String(
                RandomNumberGenerator.GetBytes(32)
            );

            Sessions[token] = (
                username,
                DateTime.UtcNow.AddHours(2)
            );

            return token;
        }

        public static string? GetUsername(string token)
        {
            if (!Sessions.TryGetValue(token, out var session))
                return null;

            if (DateTime.UtcNow > session.ExpiresAt)
            {
                Sessions.TryRemove(token, out _);
                return null;
            }

            return session.Username;
        }
    }
}
