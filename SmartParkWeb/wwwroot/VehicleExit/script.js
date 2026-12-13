let selectedCar = null;

const message = document.getElementById("message");
const confirmBtn = document.getElementById("confirmBtn");

confirmBtn.disabled = true;

// تحميل السيارات المسجلة عند مريم
function getVehicles() {
    return JSON.parse(
        localStorage.getItem("parkingVehicles")
    ) || [];
}

// تحويل وقت الدخول لصيغة مناسبة للـ C#
function formatEntryTime(value) {
    if (value.includes("/")) {
        const [date, time] = value.split(",");
        const [day, month, year] = date.trim().split("/");
        const [h, m, s] = time.trim().split(":");

        return new Date(
            Number(year), Number(month) - 1,
            Number(day), Number(h),
            Number(m), Number(s)
        ).toISOString();
    }

    return new Date(value).toISOString();
}

// تجهيز البيانات للإرسال
function getRequest() {
    return {
        plateNumber: selectedCar.plateNumber,
        slotId: selectedCar.slotId || "",
        entryTime: formatEntryTime(selectedCar.entryTime)
    };
}

// البحث عن السيارة
async function searchVehicle() {
    const plate = document.getElementById("plate")
        .value.trim().toUpperCase();

    confirmBtn.disabled = true;
    document.getElementById("duration").value = "";
    document.getElementById("fee").value = "";

    selectedCar = getVehicles().find(v =>
        v.plateNumber.trim().toUpperCase() === plate
    );

    if (!selectedCar) {
        message.textContent = "Vehicle not found";
        return;
    }

    try {
        const response = await fetch("/api/exit/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(getRequest())
        });

        if (!response.ok) throw new Error(response.status);

        const data = await response.json();

        document.getElementById("duration").value =
            data.duration + " minutes";

        document.getElementById("fee").value =
            data.fee + " EGP";

        message.textContent =
            "Entry Time: " + selectedCar.entryTime;

        confirmBtn.disabled = false;

    } catch (error) {
        message.textContent = "Error: " + error.message;
    }
}

// تأكيد الدفع والخروج
async function confirmExit() {
    if (!selectedCar) return;

    confirmBtn.disabled = true;

    try {
        const response = await fetch("/api/exit/confirm", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(getRequest())
        });

        if (!response.ok) throw new Error(response.status);

        const record = await response.json();

        const vehicles = getVehicles().filter(v =>
            v.plateNumber.trim().toUpperCase() !==
            selectedCar.plateNumber.trim().toUpperCase()
        );

        localStorage.setItem(
            "parkingVehicles", JSON.stringify(vehicles)
        );

        message.textContent =
            "Exit successful! Paid: " + record.fee + " EGP";

        document.getElementById("plate").value = "";
        document.getElementById("duration").value = "";
        document.getElementById("fee").value = "";

        selectedCar = null;

    } catch (error) {
        message.textContent = "Exit failed: " + error.message;
        confirmBtn.disabled = false;
    }
}

// إلغاء الاختيار عند تغيير الرقم
document.getElementById("plate").addEventListener("input", () => {
    selectedCar = null;
    confirmBtn.disabled = true;
    document.getElementById("duration").value = "";
    document.getElementById("fee").value = "";
    message.textContent = "";
});