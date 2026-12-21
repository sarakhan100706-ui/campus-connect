// ================= UPLOAD NOTE =================
async function uploadNote() {

    const title = document.getElementById("noteTitle").value.trim();
    const course = document.getElementById("uploadCourse").value;
    const semester = document.getElementById("uploadSemester").value;

    if (!title || !course || !semester) {
        alert("Please fill all fields.");
        return;
    }

    // Open file picker
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".pdf";

    fileInput.click();

    fileInput.onchange = async () => {

        const file = fileInput.files[0];

        if (!file) {
            alert("Please select a PDF file.");
            return;
        }

        const formData = new FormData();

        formData.append("title", title);
        formData.append("course", course);
        formData.append("semester", semester);
        formData.append("file", file);
        formData.append("uploaded_by", localStorage.getItem("username"));

        try {

            const response = await fetch("https://campusconnect-lo7s.onrender.com/upload-note", {
                method: "POST",
                body: formData
            });

            const data = await response.text();

            alert(data);

            // Clear form
            document.getElementById("noteTitle").value = "";
            document.getElementById("uploadCourse").value = "";
            document.getElementById("uploadSemester").value = "";

            // Refresh current search results
            showNotes();

        } catch (err) {

            console.error(err);
            alert("Failed to upload note.");

        }

    };

}



// ================= SEARCH NOTES =================
async function showNotes() {

    const course = document.getElementById("searchCourse").value;
    const semester = document.getElementById("searchSemester").value;

    if (!course || !semester) {
        alert("Please select both Course and Semester.");
        return;
    }

    try {

        const response = await fetch("https://campusconnect-lo7s.onrender.com/notes");
        const notes = await response.json();

        const container = document.getElementById("notesResults");
        container.innerHTML = "";

        const filtered = filterNotes(notes, course, semester);

        if (filtered.length === 0) {

            container.innerHTML = `
                <div class="empty-state">

                    <div class="empty-icon">📄</div>

                    <p>
                        No notes are available for the selected course and semester.
                    </p>

                </div>
            `;

            return;
        }

        filtered.forEach(note => {

            container.innerHTML += `
                <div class="card">

                    <div class="card-info">

                        <h4>${note.title}</h4>

                        <p>${note.course} | Semester ${note.semester}</p>

                    </div>

                    <a
                        class="download-btn"
                        href="https://campusconnect-lo7s.onrender.com/uploads/${note.file}"
                        target="_blank">

                        📥 Download PDF

                    </a>

                </div>
            `;

        });

    } catch (err) {

        console.error(err);
        alert("Failed to load notes.");

    }

}



// ================= PAGE LOAD =================
window.onload = () => {

    const role = localStorage.getItem("role");

    // Show upload section only for seniors
    if (role === "Senior") {
        document.getElementById("seniorNotesUpload").style.display = "block";
    }

};
