const form = document.querySelector("#ticketForm");
const message = document.querySelector("#formMessage");
const list = document.querySelector("#ticketList");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function updateStats(tickets) {
  document.querySelector("#totalCount").textContent = tickets.length;
  document.querySelector("#openCount").textContent = tickets.filter(t => t.status === "Open").length;
  document.querySelector("#progressCount").textContent = tickets.filter(t => t.status === "In Progress").length;
  document.querySelector("#resolvedCount").textContent = tickets.filter(t => t.status === "Resolved").length;
}

function renderTickets(tickets) {
  updateStats(tickets);
  if (!tickets.length) {
    list.innerHTML = '<div class="empty-state">No tickets yet. Submit the first support request.</div>';
    return;
  }
  list.innerHTML = tickets.map(t => `
    <article class="ticket">
      <div class="ticket-top">
        <div><h3>#${t.id} · ${escapeHtml(t.subject)}</h3><div class="ticket-meta">${escapeHtml(t.requester)} · ${escapeHtml(t.email)}</div></div>
        <span class="pill ${t.priority.toLowerCase()}">${escapeHtml(t.priority)}</span>
      </div>
      <p class="ticket-desc">${escapeHtml(t.description)}</p>
      <div class="ticket-bottom">
        <span class="ticket-meta">${escapeHtml(t.created_at)}</span>
        <select class="status-select" aria-label="Update status for ticket ${t.id}" data-id="${t.id}">
          ${["Open", "In Progress", "Resolved"].map(s => `<option ${t.status === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </div>
    </article>`).join("");
}

async function loadTickets() {
  list.innerHTML = '<div class="empty-state">Loading tickets…</div>';
  try {
    const response = await fetch("/api/tickets");
    if (!response.ok) throw new Error("Could not load tickets");
    renderTickets(await response.json());
  } catch (error) {
    list.innerHTML = '<div class="empty-state">Could not load tickets. Check that the application server is running.</div>';
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "Submitting…";
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Submission failed");
    form.reset();
    message.textContent = `Ticket #${result.id} submitted successfully.`;
    await loadTickets();
  } catch (error) {
    message.textContent = error.message;
  }
});

list.addEventListener("change", async event => {
  if (!event.target.matches(".status-select")) return;
  const id = event.target.dataset.id;
  try {
    const response = await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: event.target.value })
    });
    if (!response.ok) throw new Error("Could not update status");
    await loadTickets();
  } catch (error) {
    alert(error.message);
    await loadTickets();
  }
});

document.querySelector("#refreshBtn").addEventListener("click", loadTickets);
loadTickets();
