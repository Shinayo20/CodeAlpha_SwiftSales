import { api } from "../api.js";
import { $, onSubmit, run, toast, saveSession } from "../ui.js";

const registerForm = $("#register");
const verifyForm = $("#verify");
const resend = $("#resend");

let email = "";

const showCodeform = () => {
  registerForm.hidden = true;
  verifyForm.hidden = false;
};

onSubmit(registerForm, async (body) => {
  email = body.email;
  const { message } = await api("/auth/register", { method: "POST", body });
  showCodeform();
  toast(message);
});

onSubmit(verifyForm, async ({ code }) => {
  saveSession(
    await api("/auth/verify", { method: "POST", body: { email, code } }),
  );
  location.href = "index.html";
});

resend.addEventListener("click", (event) => {
  run(async () => {
    const { message } = await api("/auth/resend", {
      method: "POST",
      body: { email },
    });
    toast(message);
  }, event.target);
});
