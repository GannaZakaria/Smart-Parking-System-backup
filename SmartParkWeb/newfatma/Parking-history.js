const urlParams = new URLSearchParams(window.location.search);
const selectedPlate = urlParams.get("plate");

const recordsContainer = document.getElementById("records");
const message = document.getElementById("message");
const historyDate = document.getElementById("historyDate");

function displayRecords(records) {
    recordsContainer.replaceChildren();

    records.forEach(record => {
        const card = document.createElement("div");
        card.className = "record";

        const title = document.createElement("h3");
        title.textContent = `Vehicle: ${record.plateNumber}`;

        const details = [
            `Record ID: ${record.recordId}`,
            `Parking Slot: ${record.slotId}`,
            `Entry Time: ${new Date(record.entryTime).toLocaleString()}`,
            `Exit Time: ${
                record.exitTime
                    ? new Date(record.exitTime).toLocaleString()
                    : "Still Parked"
            }`,
            `Duration: ${Number(
                record.durationMinutes ??
                record.durationHours*60
            ).toFixed(0)} minutes`,
        ];

        card.appendChild(title);

        details.forEach(detail => {
            const p = document.createElement("p");
            p.textContent = detail;
            card.appendChild(p);
        });

        const status = document.createElement("span");
        status.className = "status";

        if (record.status !== "Active") {
            status.classList.add("completed");
        }

        status.textContent = record.status;

        card.appendChild(status);
        recordsContainer.appendChild(card);
    });
}

async function loadHistory(date = "") {
    recordsContainer.replaceChildren();
    message.className = "";
    message.textContent = "Loading records...";

    try {
        const url = date
            ? `/api/history/date/${encodeURIComponent(date)}`
            : "/api/history";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to load parking history.");
        }

        const records = await response.json();

        if (!Array.isArray(records) || records.length === 0) {
            message.textContent = "No parking records found.";
            return;
        }

        message.textContent =
            `Found ${records.length} parking record(s).`;

        displayRecords(records);

    } catch (error) {
        message.textContent = error.message;
        message.className = "error";
    }
}

async function loadVehicleHistory(plate) {
    recordsContainer.replaceChildren();
    message.className = "";
    message.textContent = "Loading vehicle history...";

    try {
        const response = await fetch(
            `/api/history/plate/${encodeURIComponent(plate)}`
        );

        if (response.status === 404) {
            message.textContent =
                "No records found for this vehicle.";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load vehicle history.");
        }

        const records = await response.json();

        if (!Array.isArray(records) || records.length === 0) {
            message.textContent = "No records found.";
            return;
        }

        message.textContent =
            `Parking history for ${plate}: ${records.length} record(s).`;

        displayRecords(records);

    } catch (error) {
        message.textContent = error.message;
        message.className = "error";
    }
}

// Filter records by date
document.getElementById("filterBtn").addEventListener("click", () => {
    const date = historyDate.value;

    if (!date) {
        message.textContent = "Please select a date.";
        message.className = "error";
        return;
    }

    loadHistory(date);
});

// Show all records
document.getElementById("allBtn").addEventListener("click", () => {
    historyDate.value = "";
    loadHistory();
});

// Load the correct records when the page opens
if (selectedPlate) {
    loadVehicleHistory(selectedPlate);
} else {
    loadHistory();
}