//Ganna

using System.Text.Json;

namespace SmartPark
{
    public class UserManager
    {
        private readonly string _filePath;

        private static readonly SemaphoreSlim _fileLock = new(1, 1);

        private readonly JsonSerializerOptions _options = new()
        {
            WriteIndented = true
        };

        public UserManager(IWebHostEnvironment environment)
        {
            string dataFolder = Path.Combine(
                environment.ContentRootPath,
                "Data"
            );

            Directory.CreateDirectory(dataFolder);

            _filePath = Path.Combine(dataFolder, "users.json");

            if (!File.Exists(_filePath))
            {
                File.WriteAllText(_filePath, "[]");
            }
        }

        // Read all users
        public async Task<List<User>> GetAllAsync()
        {
            await _fileLock.WaitAsync();

            try
            {
                return await ReadUsersAsync();
            }
            finally
            {
                _fileLock.Release();
            }
        }

        // Find user by username
        public async Task<User?> FindByUsernameAsync(string username)
        {
            var users = await GetAllAsync();

            return users.FirstOrDefault(u =>
                u.Username.Equals(
                    username,
                    StringComparison.OrdinalIgnoreCase
                )
            );
        }

        // Add a new user
        public async Task<bool> AddAsync(User newUser)
        {
            await _fileLock.WaitAsync();

            try
            {
                var users = await ReadUsersAsync();

                bool exists = users.Any(u =>
                    u.Username.Equals(
                        newUser.Username,
                        StringComparison.OrdinalIgnoreCase
                    )
                    ||
                    u.Email.Equals(
                        newUser.Email,
                        StringComparison.OrdinalIgnoreCase
                    )
                );

                if (exists)
                {
                    return false;
                }

                users.Add(newUser);

                await SaveUsersAsync(users);

                return true;
            }
            finally
            {
                _fileLock.Release();
            }
        }

        // Delete a user
        public async Task<bool> DeleteAsync(string id)
        {
            await _fileLock.WaitAsync();

            try
            {
                var users = await ReadUsersAsync();

                var user = users.FirstOrDefault(u => u.Id == id);

                if (user == null)
                {
                    return false;
                }

                users.Remove(user);

                await SaveUsersAsync(users);

                return true;
            }
            finally
            {
                _fileLock.Release();
            }
        }

        // Read JSON file
        private async Task<List<User>> ReadUsersAsync()
        {
            string json = await File.ReadAllTextAsync(_filePath);

            return JsonSerializer.Deserialize<List<User>>(json)
                   ?? new List<User>();
        }

        // Save JSON file
        private async Task SaveUsersAsync(List<User> users)
        {
            string json = JsonSerializer.Serialize(users, _options);

            await File.WriteAllTextAsync(_filePath, json);
        }
    }
}
