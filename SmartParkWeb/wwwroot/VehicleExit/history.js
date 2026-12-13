// عرض سجل خروج السيارات
async function loadHistory() {
    const response = await fetch("/api/exit/history");
    const records = await response.json();

    const list = document.getElementById("historyList");

    list.innerHTML = "";

    if (records.length === 0) {
        list.textContent = "No exit records";
        return;
    }

    records.forEach(record => {
        list.innerHTML += `
            <div class="details">
                <b>Plate: ${record.plateNumber}</b><br>
                Slot: ${record.slotId}<br>
                Duration: ${record.duration} minutes<br>
                Fee: ${record.fee} EGP<br>
                Exit: ${new Date(record.exitTime).toLocaleString()}
            </div>
        `;
    });
}

// استرجاع آخر سيارة خرجت
async function undoExit() {
    const response = await fetch("/api/exit/undo", {
        method: "POST"
    });

    if (!response.ok) {
        alert("No records to undo");
        return;
    }

    const record = await response.json();

    const vehicles = JSON.parse(
        localStorage.getItem("parkingVehicles") || "[]"
    );

    vehicles.push({
        plateNumber: record.plateNumber,
        slotId: record.slotId,
        entryTime: record.entryTime
    });

    localStorage.setItem(
        "parkingVehicles", JSON.stringify(vehicles)
    );

    document.getElementById("message").textContent =
        "Vehicle restored successfully!";

    await loadHistory();
}

loadHistory();