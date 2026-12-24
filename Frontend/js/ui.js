import { api, user, ready, clearSession } from "./api.js";

export { setSession as saveSession } from "./api.js";

export const $ = (selector) => document.querySelector(selector);

//Always escapes text from the server before putting it in the innerHTML ( stops XSS)
export const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

//The backend stores money in kobo
export const naira = (kobo) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(
    kobo / 100,
  );

let toastTimer;
export function toast(message, isError = false) {
  const box = $("#toast");
  box.textContent = message;
  box.className = `toast show${isError ? " error" : ""}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (box.className = "toast"), 4000);
}

export async function run(task, button) {
  if (button) button.disabled = true;
  try {
    await task();
  } catch (error) {
    toast(error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
}

export function onSubmit(form, handler) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    run(() => handler(data), event.submitter);
  });
}

/* ==============================
            LOGIN STATE
=================================*/

//Used at the top of pages that need login. The backend still does the real check.
export function requireLogin(role) {
  if (!user) {
    const next = location.pathname.split("/").pop() + location.search;
    location.replace(`login.html?next=${encodeURIComponent(next)}`);
    return false;
  }
  if (role && user?.role !== role) {
    location.replace("index.html");
    return false;
  }
  return true;
}

export async function logout(path = "/auth/logout") {
  await api(path, { method: "POST" });
  clearSession();
  location.href = "index.html";
}

/* ==============================
             HEADER 
=================================*/
export async function updateCartCount() {
  const badge = $("#cartCount");
  if (!badge) return;

  let count = 0;
  try {
    const { cart } = await api("/carts");
    badge.textContent = cart?.itemCount ?? 0;
  } catch {
    badge.textContent = "0";
  }
}

const HINT = "swiftsales:who";

//only the role, never the token. It lets the right links show instantly
function readHint() {
  try {
    return localStorage.getItem(HINT);
  } catch {
    return null;
  }
}

function saveHint() {
  try {
    localStorage.setItem(HINT, user ? user.role : "guest");
  } catch {}
}

export function renderHeader(user, confirmed = true) {
  const isLoggedIn = Boolean(user);
  const isAdmin = user?.role === "admin";

  document.querySelectorAll("[data-guest]").forEach((el) => {
    el.hidden = isLoggedIn;
  });

  document.querySelectorAll("[data-user]").forEach((el) => {
    el.hidden = !isLoggedIn;
  });

  document.querySelectorAll("[data-admin]").forEach((el) => {
    el.hidden = !isAdmin;
  });

  document.querySelectorAll("[data-customer]").forEach((el) => {
    el.hidden = !isLoggedIn || isAdmin;
  });

  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === here) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  $(".nav")?.classList.add("ready");

  if (confirmed) saveHint(user);
  if (user && confirmed) updateCartCount();
}

window.addEventListener("session:change", (event) => {
  renderHeader(event.detail.user);
});

$("#logout")?.addEventListener("click", (event) => {
  event.preventDefault();
  run(() => logout());
});

export function renderPager(box, { page, limit, total }, goTo) {
  const pages = Math.max(1, Math.ceil(total / limit));

  if (!box || pages <= 1) {
    if (box) box.innerHTML = "";
    return;
  }
  box.innerHTML = `
    <button class="btn btn-light btn-small" ${page <= 1 ? "disabled" : ""}>Previous</button>
    <span class="muted">Page ${page} of ${pages}</span>
    <button class="btn btn-light btn-small" ${page >= pages ? "disabled" : ""}>Next</button>`;
  const [previous, next] = box.querySelectorAll("button");
  previous.onclick = () => goTo(page - 1);
  next.onclick = () => goTo(page + 1);
}

// Send the customet to paystack
export async function payOrder(orderId) {
  const { authorizationUrl } = await api("/payments/initialize", {
    method: "POST",
    body: { orderId },
  });
  location.href = authorizationUrl;
}

/* Year */
const year = $("#year");
if (year) year.textContent = new Date().getFullYear();

/* Hamburger */
const nav = $("#nav");
const menuToggle = $("#menu-toggle");

menuToggle?.addEventListener("click", () => {
  const isOpen = nav?.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation",
  );
});

const hint = readHint();
if (hint) renderHeader(hint === "guest" ? null : { role: hint }, false);

await ready;
renderHeader(user);
