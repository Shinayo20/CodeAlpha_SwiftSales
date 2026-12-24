import { api, ready } from "../api.js";
import { $, onSubmit, saveSession } from "../ui.js";

const login = $("#login");

//Allow going back to only one of our own pages
const next = new URLSearchParams(location.search).get("next");
const target = /^[\w-]+\.html(\?[\w=&-]*)?$/.test(next) ? next : "index.html";

onSubmit(login, async (body) => {
  await ready;
  saveSession(await api("/auth/login", { method: "POST", body }));
  location.href = target;
});
