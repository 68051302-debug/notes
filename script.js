// All github.io sites of one user share localStorage, so the key is specific.
const STORAGE_KEY = "notes-app.notes";

const form = document.getElementById("note-form");
const textBox = document.getElementById("note-text");
const list = document.getElementById("note-list");
const emptyMessage = document.getElementById("empty");
const offlineMessage = document.getElementById("offline");
const saveError = document.getElementById("save-error");

// Notes are stored newest first: [{ text, time }, ...]
function loadNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function showNotes(notes) {
  const items = notes.map((note) => {
    const text = document.createElement("p");
    text.className = "note-text";
    text.textContent = note.text; // Plain text: HTML in a note never runs.

    const time = document.createElement("time");
    time.className = "note-time";
    const date = new Date(note.time);
    time.dateTime = date.toISOString();
    time.textContent = date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

    const item = document.createElement("li");
    item.append(text, time);
    return item;
  });
  list.replaceChildren(...items);
  emptyMessage.hidden = notes.length > 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = textBox.value.trim();
  if (text) {
    // Read again first, so a note added in another tab is not lost.
    const notes = [{ text, time: Date.now() }, ...loadNotes()];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      saveError.textContent = "This note could not be saved. Your browser's storage may be full or turned off.";
      saveError.hidden = false;
      return;
    }
    textBox.value = "";
    showNotes(notes);
  }
  saveError.hidden = true;
  textBox.focus();
});

// Another tab changed the notes.
window.addEventListener("storage", () => showNotes(loadNotes()));

function showConnection() {
  offlineMessage.hidden = navigator.onLine;
}
window.addEventListener("online", showConnection);
window.addEventListener("offline", showConnection);

showNotes(loadNotes());
showConnection();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.error("Offline support could not start:", error);
  });
}
