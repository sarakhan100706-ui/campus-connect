// ================= GLOBAL =================

let selectedDoubtId = null;

// ================= PAGE LOAD =================

window.onload = () => {

    loadDoubts();

    loadNotifications();

};

// ================= POST DOUBT =================

async function postDoubt() {

    const question = document.getElementById("questionInput").value.trim();
    const course = document.getElementById("courseInput").value;

    if (!question || !course) {
        alert("Please enter your question and select a course.");
        return;
    }

    const response = await fetch("https://campusconnect-lo7s.onrender.com/add-doubt", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            question,
            course,
            asked_by: localStorage.getItem("username")

        })

    });

    const data = await response.text();

    alert(data);

    document.getElementById("questionInput").value = "";
    document.getElementById("courseInput").value = "";

    loadDoubts();

}

// ================= LOAD DOUBTS =================

async function loadDoubts() {

    const response = await fetch("https://campusconnect-lo7s.onrender.com/doubts");
    const doubts = await response.json();

    const container = document.getElementById("doubtsContainer");

    container.innerHTML = "";

    if (doubts.length === 0) {

        container.innerHTML = `

            <div class="doubt-card">

                <div class="question-icon">?</div>

                <div class="doubt-info">

                    <h3>No doubts yet</h3>

                    <div class="meta">
                        <span>Be the first to ask a question.</span>
                    </div>

                </div>

            </div>

        `;

        return;

    }

    const role = localStorage.getItem("role");

    doubts.forEach(d => {

        let answerText =
            d.answer
                ? d.answer
                : "Waiting for senior reply...";

        let button = "";

        if (role === "Senior") {

            button = `
                <button
                    class="answer-btn"
                    onclick="openAnswerModal(${d.id})">
                    Answer
                </button>
            `;

        }

        container.innerHTML += `

        <div class="doubt-card">

            <div class="question-icon">?</div>

            <div class="doubt-info">

                <h3>${d.question}</h3>

                <div class="meta">

                    <span>👤 ${d.asked_by}</span>

                    <span>📘 ${d.course}</span>

                </div>

            </div>

            <div class="answer-preview">

                ${answerText}

            </div>

            ${button}

        </div>

        `;

    });

}

// ================= OPEN MODAL =================

function openAnswerModal(id) {

    selectedDoubtId = id;

    document.getElementById("answerInput").value = "";

    document.getElementById("answerModal").style.display = "flex";

}

// ================= CLOSE MODAL =================

function closeAnswerModal() {

    document.getElementById("answerModal").style.display = "none";

}

// ================= SUBMIT ANSWER =================

async function submitAnswer() {

    const answer = document.getElementById("answerInput").value.trim();

    if (!answer) {

        alert("Please enter an answer.");

        return;

    }

    const response = await fetch("https://campusconnect-lo7s.onrender.com/answer-doubt", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            id: selectedDoubtId,
            answer: answer

        })

    });

    const data = await response.text();

    alert(data);

    closeAnswerModal();

    loadDoubts();

}
// ================= NOTIFICATIONS =================

async function loadNotifications() {

    const username = localStorage.getItem("username");

    if (!username) return;

    const response = await fetch(
        `https://campusconnect-lo7s.onrender.com/notifications/${username}`
    );

    const notifications = await response.json();
    const badge = document.getElementById("notificationCount");

if (notifications.length > 0) {
    badge.style.display = "flex";
    badge.innerText = notifications.length;
} else {
    badge.style.display = "none";
    badge.innerText = "";
}

    const list = document.getElementById("notificationList");

console.log("Notification List:", list);

if (!list) {
    console.log("notificationList not found");
    return;
}

list.innerHTML = "";

    if (notifications.length === 0) {

        list.innerHTML = "<p>No notifications.</p>";
        return;

    }

    notifications.forEach(n => {

        list.innerHTML += `

            <div style="
                padding:10px;
                border-bottom:1px solid #eee;
                font-size:14px;
            ">

                ${n.message}

            </div>

        `;

    });

}

// ================= TOGGLE PANEL =================

async function toggleNotifications(event) {

    if (event) event.stopPropagation();

    const panel = document.getElementById("notificationPanel");

    if (panel.style.display === "block") {
        panel.style.display = "none";
        return;
    }

    await loadNotifications();

    panel.style.display = "block";

    const username = localStorage.getItem("username");

    await fetch("https://campusconnect-lo7s.onrender.com/notifications/read", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username })
    });

    document.getElementById("notificationCount").style.display = "none";
}
// Close notification panel when clicking outside
document.addEventListener("click", function (event) {

    const panel = document.getElementById("notificationPanel");
    const bell = document.getElementById("notificationBtn");

    // If panel isn't open, do nothing
    if (panel.style.display !== "block") return;

    // If clicked inside the panel, do nothing
    if (panel.contains(event.target)) return;

    // If clicked on the bell, do nothing
    if (bell.contains(event.target)) return;

    // Otherwise close it
    panel.style.display = "none";

});
