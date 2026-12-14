const dateFilter = document.getElementById("dateFilter");
const filterBtn = document.getElementById("filterBtn");
const showAllBtn = document.getElementById("showAllBtn");
const statusMessage = document.getElementById("statusMessage");
const historyRecords = document.getElementById("historyRecords");

const params = new URLSearchParams(window.location.search);
const initialPlate = params.get("plate")?.trim() || "";

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatDuration(record) {
    if (record.durationText) {
        return escapeHTML(record.durationText);
    }
    if (record.durationHours !== undefined && record.durationHours !== null) {
        return `${escapeHTML(record.durationHours)} hours`;
    }
    return "N/A";
}

function formatFee(record) {
    if (record.fee === undefined || record.fee === null) {
        return "N/A";
    }
    return typeof record.fee === "number"
        ? `${escapeHTML(record.fee.toFixed(2))} EGP`
        : escapeHTML(record.fee);
}

function renderRecords(records, labelText = "") {
    if (!Array.isArray(records) || records.length === 0) {
        statusMessage.innerHTML = "";
        historyRecords.innerHTML = '<p class="empty">No parking records found.</p>';
        return;
    }

    statusMessage.innerHTML = `<p class="empty" style="padding: 12px 0 0; color: #252b36;">Showing ${records.length} record(s)${labelText ? ` ${escapeHTML(labelText)}` : ""}.</p>`;

    historyRecords.innerHTML = records.map(record => `
        <div class="record">
            <h3>🚗 Vehicle: ${escapeHTML(record.plateNumber)}</h3>
            <p><b>Record ID:</b> ${escapeHTML(record.recordId)}</p>
            <p><b>Parking Slot:</b> ${escapeHTML(record.slotId)}</p>
            <p><b>Entry Time:</b> ${escapeHTML(new Date(record.entryTime).toLocaleString())}</p>
            <p><b>Exit Time:</b> ${record.exitTime ? escapeHTML(new Date(record.exitTime).toLocaleString()) : "Still Parked"}</p>
            <p><b>Duration:</b> ${formatDuration(record)}</p>
            <p><b>Fee:</b> ${formatFee(record)}</p>
            <span class="status ${record.status === "Active" ? "" : "completed"}">
                ${escapeHTML(record.status)}
            </span>
        </div>
    `).join("");
}

function matchesSelectedDate(record, selectedDateStr) {
    if (!selectedDateStr || !record.entryTime) return true;
    const entryDate = new Date(record.entryTime);
    if (Number.isNaN(entryDate.getTime())) return false;

    const year = entryDate.getFullYear();
    const month = String(entryDate.getMonth() + 1).padStart(2, "0");
    const day = String(entryDate.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}` === selectedDateStr;
}

async function loadRecords(selectedDate = "") {
    statusMessage.innerHTML = "";
    historyRecords.innerHTML = '<p class="empty">Loading parking records...</p>';

    try {
        const endpoint = initialPlate
            ? `/api/history/plate/${encodeURIComponent(initialPlate)}`
            : `/api/history`;

        const response = await fetch(endpoint);

        if (response.status === 404) {
            historyRecords.innerHTML = '<p class="empty">No parking records found.</p>';
            return;
        }

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        let records = await response.json();
        if (!Array.isArray(records)) {
            records = [];
        }

        if (selectedDate) {
            records = records.filter(r => matchesSelectedDate(r, selectedDate));
        }

        const contextParts = [];
        if (initialPlate) contextParts.push(`for plate "${initialPlate}"`);
        if (selectedDate) contextParts.push(`on ${selectedDate}`);

        renderRecords(records, contextParts.join(" "));
    } catch (error) {
        statusMessage.innerHTML = '<p class="error">Unable to connect to server.</p>';
        historyRecords.innerHTML = '<p class="empty">Check that the backend API is running and serving /api/history.</p>';
    }
}

filterBtn.addEventListener("click", () => {
    loadRecords(dateFilter.value);
});

showAllBtn.addEventListener("click", () => {
    dateFilter.value = "";
    loadRecords("");
});

loadRecords("");