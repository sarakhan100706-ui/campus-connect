// app.js — Demo interaction logic for CampusConnect

// Toast helper
function showToast(message) {
  const toastEl = document.getElementById('demoToast');
  const toastMsg = document.getElementById('demoToastMsg');
  if (!toastEl || !toastMsg) return;

  toastMsg.innerText = message;
  const toast = new bootstrap.Toast(toastEl);
  toast.show();
}

// LOGIN PAGE
function demoLogin(event) {
  event.preventDefault();
  showToast('Login successful (demo)');

  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1200);
}

function googleLogin() {
  showToast('Google login simulated (college ID)');

  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1200);
}

// CONTACT / ASK DOUBT MODAL
let contactModal;

function openContactModal(title) {
  const modalEl = document.getElementById('contactModal');
  const modalTitle = document.getElementById('contactModalTitle');

  if (!modalEl) return;

  if (modalTitle && title) {
    modalTitle.innerText = title;
  }

  contactModal = new bootstrap.Modal(modalEl);
  contactModal.show();
}

function sendContactRequest(event) {
  event.preventDefault();

  if (contactModal) {
    contactModal.hide();
  }

  showToast('Request sent successfully (demo)');
}

// OPTIONAL: Simple page-load animation cue
window.addEventListener('DOMContentLoaded', () => {
  console.log('CampusConnect demo loaded');
});
