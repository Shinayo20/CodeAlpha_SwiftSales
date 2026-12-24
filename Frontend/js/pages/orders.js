import { api, ready } from "../api.js";
import {
  $,
  esc,
  naira,
  run,
  requireLogin,
  renderPager,
  payOrder,
} from "../ui.js";

const box = $("#orders");
let currentPage = 1;

const orderCard = (
  o,
) => `<article class="card stack order-card" data-id="${esc(o._id)}">
    <div class="row">
      <div><p class="muted">Order placed</p><strong>${new Date(o.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</strong></div>
      <span class="status">${esc(o.status)}</span>
    </div>
    <div class="order-items">${o.items.map((i) => `<p>${esc(i.name)} <span class="muted">× ${Number(i.quantity)}</span></p>`).join("")}</div>
    <div class="row">
      <div><p class="muted">Order total</p><strong>${naira(o.total)}</strong></div>
      ${
        o.status === "pending"
          ? `<div>
             <button class="btn" data-action="pay">Pay now</button>
             <button class="btn btn-danger" data-action="cancel">Cancel</button>
           </div>`
          : ""
      }
    </div>
  </article>`;

async function load(page = currentPage) {
  currentPage = page;
  const data = await api(`/orders?page=${page}&limit=10`);
  box.innerHTML =
    data.orders.map(orderCard).join("") ||
    '<div class="empty-state"><h2>No orders yet</h2><p>Your completed and pending purchases will appear here.</p><a class="btn" href="index.html#shop">Start shopping</a></div>';
  renderPager($("#pager"), data, (p) => run(() => load(p)));
}

box.addEventListener("click", (e) => {
  const button = e.target.closest("[data-action]");
  if (!button) return;
  const { id } = button.closest("[data-id]").dataset;

  if (button.dataset.action === "pay") return run(() => payOrder(id), button);

  if (confirm("Cancel this order")) {
    run(async () => {
      await api(`/orders/${id}/cancel`, { method: "PATCH" });
      await load();
    }, button);
  }
});

run(async () => {
  await ready;

  if (requireLogin()) {
    await load();
  }
});
