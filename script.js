
// =====================================
// LOAD DATABASE
// =====================================
let students = JSON.parse(localStorage.getItem("students")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];

// =====================================
// SAVE DATABASE
// =====================================
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

// =====================================
// CLOCK
// =====================================
function updateClock() {
    const now = new Date();

    const clock = document.getElementById("clock");
    const date = document.getElementById("date");

    if (clock) {
        clock.textContent = now.toLocaleTimeString();
    }

    if (date) {
        date.textContent = now.toLocaleDateString();
    }
}

// =====================================
// REGISTER MINISTER
// =====================================
function registerStudent() {
    const name = document.getElementById("studentName").value.trim();
    const id = document.getElementById("studentID").value.trim();
    const fingerprint = document.getElementById("fingerprintID").value.trim();

    if (!name || !id || !fingerprint) {
        alert("Please fill in all fields!");
        return;
    }

    if (students.some(s => s.id === id || s.fingerprint === fingerprint)) {
        alert("Minister ID or Fingerprint ID already exists!");
        return;
    }

    students.push({ name, id, fingerprint });

    saveData();
    displayMinisters();

    alert("Minister successfully registered!");

    document.getElementById("studentName").value = "";
    document.getElementById("studentID").value = "";
    document.getElementById("fingerprintID").value = "";
}

// =====================================
// DISPLAY MINISTERS
// =====================================
function displayMinisters(searchText = "") {
    const list = document.getElementById("ministerList");
    const count = document.getElementById("ministerCount");

    if (!list) return;

    list.innerHTML = "";

    const filtered = students.filter(minister =>
        (minister.name + " " + minister.id + " " + minister.fingerprint)
            .toLowerCase()
            .includes(searchText.toLowerCase())
    );

    filtered.forEach(minister => {
        const row = document.createElement("tr");

        [minister.name, minister.id, minister.fingerprint].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const editCell = document.createElement("td");
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.onclick = () => editMinister(minister.id);

        editCell.appendChild(editButton);
        row.appendChild(editCell);

        const deleteCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.onclick = () => deleteMinister(minister.id);

        deleteCell.appendChild(deleteButton);
        row.appendChild(deleteCell);

        list.appendChild(row);
    });

    if (count) {
        count.textContent = "Total Ministers: " + students.length;
    }
}

// =====================================
// EDIT MINISTER
// =====================================
function editMinister(id) {
    const minister = students.find(s => s.id === id);

    if (!minister) return;

    const newName = prompt("Enter new minister name:", minister.name);
    if (newName === null) return;

    const newID = prompt("Enter new minister ID:", minister.id);
    if (newID === null) return;

    const newFingerprint = prompt("Enter new fingerprint ID:", minister.fingerprint);
    if (newFingerprint === null) return;

    const name = newName.trim();
    const newId = newID.trim();
    const fingerprint = newFingerprint.trim();

    if (!name || !newId || !fingerprint) {
        alert("Fields cannot be empty!");
        return;
    }

    if (students.some(s =>
        s !== minister &&
        (s.id === newId || s.fingerprint === fingerprint)
    )) {
        alert("Minister ID or Fingerprint ID already exists!");
        return;
    }

    const oldID = minister.id;

    minister.name = name;
    minister.id = newId;
    minister.fingerprint = fingerprint;

    attendance.forEach(record => {
        if (record.id === oldID) {
            record.id = newId;
            record.name = name;
        }
    });

    saveData();
    displayMinisters();
    displayAttendance();

    alert("Minister updated successfully!");
}

// =====================================
// DELETE MINISTER
// =====================================
function deleteMinister(id) {
    const minister = students.find(s => s.id === id);

    if (!minister) return;

    if (!confirm("Delete " + minister.name + " and all attendance records?")) {
        return;
    }

    students = students.filter(s => s.id !== id);
    attendance = attendance.filter(a => a.id !== id);

    saveData();
    displayMinisters();
    displayAttendance();

    alert("Minister deleted successfully!");
}

// =====================================
// RECORD ATTENDANCE
// =====================================
function recordAttendance(status) {
    const scanInput = document.getElementById("scanID");
    const scanID = scanInput.value.trim();

    if (!scanID) {
        alert("Enter a fingerprint ID!");
        return;
    }

    const minister = students.find(s => s.fingerprint === scanID);

    if (!minister) {
        alert("Fingerprint ID not recognized!");
        return;
    }

    const now = new Date();
    const date = now.toLocaleDateString();
    const time = now.toLocaleTimeString();

    const record = attendance.find(
        r => r.id === minister.id && r.date === date
    );

    if (status === "Time In") {
        if (record) {
            alert("Time-in already recorded!");
            return;
        }

        attendance.push({
            name: minister.name,
            id: minister.id,
            date: date,
            timeIn: time,
            timeOut: "",
            status: "Time In"
        });

    } else if (status === "Time Out") {
        if (!record || record.timeOut) {
            alert("No pending time-in record found!");
            return;
        }

        record.timeOut = time;
        record.status = "Completed";
    } else {
        return;
    }

    saveData();
    displayAttendance();

    scanInput.value = "";

    const message = document.getElementById("message");

    if (message) {
        message.textContent = minister.name + " - " + status + " recorded!";
    }
}

// =====================================
// DISPLAY ATTENDANCE
// =====================================
function displayAttendance(searchText = "") {
    const list = document.getElementById("attendanceList");

    if (!list) return;

    list.innerHTML = "";

    const filtered = attendance.filter(record =>
        (record.name + " " + record.id + " " + record.date)
            .toLowerCase()
            .includes(searchText.toLowerCase())
    );

    filtered.forEach(record => {
        const row = document.createElement("tr");

        [
            record.name,
            record.id,
            record.date,
            record.timeIn,
            record.timeOut || "Pending",
            record.status
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.onclick = () => {
            deleteAttendance(attendance.indexOf(record));
        };

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        list.appendChild(row);
    });
}

// =====================================
// DELETE ATTENDANCE
// =====================================
function deleteAttendance(index) {
    if (index < 0 || index >= attendance.length) return;

    if (!confirm("Delete this attendance record?")) return;

    attendance.splice(index, 1);

    saveData();
    displayAttendance();

    alert("Attendance record deleted!");
}

// =====================================
// SEARCH ATTENDANCE
// =====================================
function searchAttendance() {
    const search = document.getElementById("searchAttendance");

    if (search) {
        displayAttendance(search.value);
    }
}

// =====================================
// EXPORT CSV
// =====================================
function exportCSV() {
    if (attendance.length === 0) {
        alert("No attendance records to export!");
        return;
    }

    const headers = [
        "Minister Name",
        "Minister ID",
        "Date",
        "Time In",
        "Time Out",
        "Status"
    ];

    const rows = attendance.map(record => [
        record.name,
        record.id,
        record.date,
        record.timeIn,
        record.timeOut || "Pending",
        record.status
    ]);

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                '"' + String(value ?? "").replace(/"/g, '""') + '"'
            ).join(",")
        )
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Minister_Attendance.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// =====================================
// START SYSTEM
// =====================================
function initializeSystem() {
    updateClock();
    displayMinisters();
    displayAttendance();

    setInterval(updateClock, 1000);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeSystem);
} else {
    initializeSystem();
}
