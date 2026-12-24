import { api } from "../api.js";
import {
  $,
  esc,
  run,
  onSubmit,
  toast,
  requireLogin,
  saveSession,
  logout,
} from "../ui.js";

const form = $("#password");

onSubmit(form, async (body) => {
  // Backend sends a new token after a password change
  saveSession(await api("/auth/change-password", { method: "PATCH", body }));
  form.reset();
  toast("Password changed");
});

$("#logoutAll").addEventListener("click", (event) => {
  run(() => logout("/auth/logout-all"), event.target);
});

if (requireLogin()) {
  run(async () => {
    const { user: me } = await api("/auth/me");
    $("#profile").innerHTML =
      `<h1>${esc(me.name)}</h1><p class="muted">${esc(me.email)}</p>`;
  });
}
