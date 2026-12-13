//RAWAN
using System.Text.Json;
using System.Text.Json.Serialization;
using SmartPark;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<ParkingSlotManager>();
builder.Services.AddSingleton<ReservationManager>();

//Ganna
builder.Services.AddSingleton<UserManager>();


//Rawan Continuted
builder.Services.ConfigureHttpJsonOptions(o =>
    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase)));

var app = builder.Build();
// GANNA - Create Admin Account

var adminUsername = builder.Configuration["AdminAccount:Username"];
var adminFullName = builder.Configuration["AdminAccount:FullName"];
var adminEmail = builder.Configuration["AdminAccount:Email"];
var adminPassword = builder.Configuration["AdminAccount:Password"];

if (!string.IsNullOrWhiteSpace(adminUsername) &&
    !string.IsNullOrWhiteSpace(adminFullName) &&
    !string.IsNullOrWhiteSpace(adminEmail) &&
    !string.IsNullOrWhiteSpace(adminPassword))
{
    var userManager = app.Services.GetRequiredService<UserManager>();

    var existingAdmin = await userManager.FindByUsernameAsync(adminUsername);

    if (existingAdmin == null)
    {
        var admin = new User
        {
            FullName = adminFullName,
            Username = adminUsername,
            Email = adminEmail,
            PasswordHash = PasswordHelper.HashPassword(adminPassword),
            Role = "Admin",
            Status = "Active"
        };

        bool added = await userManager.AddAsync(admin);

        if (!added)
        {
            throw new InvalidOperationException(
                "Admin username or email already exists."
            );
        }
    }
    else if (existingAdmin.Role != "Admin")
    {
        throw new InvalidOperationException(
            "The admin username is already used by a non-admin account."
        );
    }
}
else
{
    Console.WriteLine("Admin account settings are not configured. Admin seeding skipped.");
}

// END ADMIN SETUP
app.UseDefaultFiles();
app.MapGet("/", () => Results.Redirect("/Authentication/login.html"));

app.MapAuthEndpoints();
app.UseStaticFiles();

app.MapGet("/api/slots", (ParkingSlotManager m) => m.GetAllSlots());

app.MapGet("/api/stats", (ParkingSlotManager m) => new
{
    total = m.Total,
    available = m.AvailableCount,
    occupied = m.OccupiedCount,
    reserved = m.ReservedCount,
    fullPercent = m.FullPercent
});

app.MapPost("/api/slots/assign/{plate}", (string plate, ParkingSlotManager m) =>
{
    var slot = m.AssignSlot(plate);
    return slot == null ? Results.BadRequest("Garage full") : Results.Ok(slot);
});

app.MapPost("/api/slots/{id}/release", (string id, ParkingSlotManager m) =>
    m.ReleaseSlot(id) ? Results.Ok() : Results.NotFound());

app.MapPost("/api/slots/{id}/reserve", (string id, ParkingSlotManager m) =>
    m.ReserveSlot(id) ? Results.Ok() : Results.BadRequest("Not available"));

app.MapPost("/api/slots/{id}/status/{status}", (string id, string status, ParkingSlotManager m) =>
    Enum.TryParse<SlotStatus>(status, true, out var s) && m.SetStatus(id, s)
        ? Results.Ok() : Results.BadRequest());
// Reservations API
     // SHAHD - Vehicle Exit & Payment
       ExitEndpoints.MapExitEndpoints(app);

app.MapGet("/api/reservations", (ReservationManager manager) =>
    manager.GetAllReservations());

app.MapPost("/api/reservations", (Reservation reservation, ReservationManager manager) =>
{
    bool added = manager.AddReservation(reservation);

    return added
        ? Results.Ok(reservation)
        : Results.BadRequest("Invalid reservation or slot unavailable");
});

app.MapDelete("/api/reservations/{id:int}", (int id, ReservationManager manager) =>
    manager.CancelReservation(id)
        ? Results.Ok("Reservation cancelled")
        : Results.NotFound("Reservation not found"));
app.Run();
//RAWAN


