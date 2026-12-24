const form = document.querySelector("#login-form"), message = document.querySelector("#login-message");
const next = new URLSearchParams(location.search).get("next") || "";
if (location.protocol === "file:") message.textContent = "Login needs the server. Close this tab and double-click start.bat.";
form.onsubmit = async e => {
  e.preventDefault();
  const action = e.submitter?.value || "login";
  try {
    const res = await fetch(`/api/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    const data = await res.json();
    if (!res.ok) return message.textContent = data.error;
    location.href = /^section\/[\w-]+\.html$/.test(next) ? next : "services.html";
  } catch { message.textContent = "Cannot reach the server. Start it with start.bat and try again."; }
};
