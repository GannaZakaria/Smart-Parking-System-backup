const plateInput = document.getElementById("plateInput");
const searchBtn = document.getElementById("searchBtn");
const clearBtn = document.getElementById("clearBtn");
const results = document.getElementById("results");
const allRecords = document.getElementById("allRecords");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

async function searchVehicle() {
    const plate = plateInput.value.trim();

    if (!plate) {
        results.innerHTML =
            '<p class="error">Please enter a plate number.</p>';

        allRecords.innerHTML = "";
        return;
    }

    results.textContent = "Searching...";
    allRecords.innerHTML = "";

    try {
        const response = await fetch(
            `/api/history/plate/${encodeURIComponent(plate)}`
        );

        if (response.status === 404) {
            results.innerHTML =
                '<p class="empty">No parking records found.</p>';
            return;
        }

        if (!response.ok) {
            throw new Error("Server error");
        }

        const records = await response.json();

        if (!Array.isArray(records) || records.length === 0) {
            results.innerHTML =
                '<p class="empty">No records found.</p>';
            return;
        }

        results.textContent =
            `Found ${records.length} parking record(s).`;

        allRecords.innerHTML = records.map(record => `
            <div class="record">

                <h3>
                    🚗 Vehicle: ${escapeHTML(record.plateNumber)}
                </h3>

                <p>
                    <b>Record ID:</b>
                    ${escapeHTML(record.recordId)}
                </p>

                <p>
                    <b>Parking Slot:</b>
                    ${escapeHTML(record.slotId)}
                </p>

                <p>
                    <b>Entry Time:</b>
                    ${escapeHTML(
                        new Date(record.entryTime).toLocaleString()
                    )}
                </p>

                <p>
                    <b>Exit Time:</b>
                    ${
                        record.exitTime
                            ? escapeHTML(
                                new Date(record.exitTime).toLocaleString()
                            )
                            : "Still Parked"
                    }
                </p>

                <p>
                    <b>Duration:</b>
                    ${escapeHTML(
    Number(record.durationMinutes ??
    record.durationHours * 60).toFixed(0)
)} minutes
                </p>

                <p>
                    <b>Fee:</b>
                    ${escapeHTML(record.fee)} EGP
                </p>

                <span class="status ${
                    record.status === "Active" ? "" : "completed"
                }">
                    ${escapeHTML(record.status)}
                </span>

            </div>
        `).join("");

        const historyButton = document.createElement("button");

        historyButton.textContent = "View Parking History";
        historyButton.className = "history-btn";

        historyButton.addEventListener("click", () => {
            window.location.href =
                `parking-history.html?plate=${encodeURIComponent(plate)}`;
        });

        results.appendChild(historyButton);

    } catch (error) {
        results.innerHTML =
            '<p class="error">Unable to connect to server.</p>';
    }
}

searchBtn.addEventListener("click", searchVehicle);

plateInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchVehicle();
    }
});

clearBtn.addEventListener("click", () => {
    plateInput.value = "";
    results.innerHTML = "";

    allRecords.innerHTML =
        '<p class="empty">Search for a vehicle to view its records.</p>';
});