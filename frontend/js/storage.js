const DOUBTS_KEY = "campusconnect_doubts_shared";

/* GET ALL DOUBTS */
function getDoubts() {
  return JSON.parse(localStorage.getItem(DOUBTS_KEY)) || [];
}

/* SAVE ALL DOUBTS */
function saveDoubts(doubts) {
  localStorage.setItem(DOUBTS_KEY, JSON.stringify(doubts));
}
