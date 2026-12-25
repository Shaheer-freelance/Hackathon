// Header login button, and the login check for pages opened without the server.
(async () => {
  const button = document.querySelector("[data-login]");
  let user = null;
  try { user = (await (await fetch("/api/me")).json()).username; } catch {}
  if (!user && location.pathname.includes("/section/")) return location.replace("../login.html");
  if (!user || !button) return;
  button.textContent = `Log out (${user})`;
  button.onclick = async e => {
    e.preventDefault();
    await fetch("/api/logout", { method: "POST", headers: { "Content-Type": "application/json" } });
    location.href = button.getAttribute("href").replace("login.html", "index.html");
  };
})();
