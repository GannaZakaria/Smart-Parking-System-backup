const vehicleEntryForm = document.getElementById("vehicleEntryForm");

const plateNumber = document.getElementById("plateNumber");
const ownerName = document.getElementById("ownerName");
const vehicleType = document.getElementById("vehicleType");
const entryTime = document.getElementById("entryTime");

// Display current entry time
function updateEntryTime() {
    const now = new Date();

    entryTime.value = now.toLocaleString("en-GB", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

updateEntryTime();

// Register vehicle entry
vehicleEntryForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (
        plateNumber.value.trim() === "" ||
        ownerName.value.trim() === "" ||
        vehicleType.value === ""
    ) {
        alert("Please fill in all required fields.");
        return;
    }

    const vehicle = {
        plateNumber: plateNumber.value.trim(),
        ownerName: ownerName.value.trim(),
        vehicleType: vehicleType.value,
        entryTime: entryTime.value
    };

    // Save vehicle locally for prototype
    let vehicles = JSON.parse(localStorage.getItem("parkingVehicles")) || [];

    vehicles.push(vehicle);

    localStorage.setItem("parkingVehicles", JSON.stringify(vehicles));

    alert("Vehicle entry registered successfully!");

    vehicleEntryForm.reset();

    updateEntryTime();
});

// Clear form
vehicleEntryForm.addEventListener("reset", function () {
    setTimeout(updateEntryTime, 0);
});