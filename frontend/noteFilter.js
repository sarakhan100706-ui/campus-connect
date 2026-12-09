
function filterNotes(notes, course, semester) {
    return notes.filter(note =>
        note.course === course &&
        String(note.semester) === String(semester)
    );
}

// Export for Node.js testing
if (typeof module !== "undefined" && module.exports) {
    module.exports = { filterNotes };
}

// Make available to the browser
if (typeof window !== "undefined") {
    window.filterNotes = filterNotes;
}
