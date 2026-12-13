//Ganna
namespace SmartPark
{
    public class User
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();

        public string FullName { get; set; } = "";

        public string Username { get; set; } = "";

        public string Email { get; set; } = "";

        public string PasswordHash { get; set; } = "";

        public string Role { get; set; } = "Client";

        public string Status { get; set; } = "Active";
    }
}
