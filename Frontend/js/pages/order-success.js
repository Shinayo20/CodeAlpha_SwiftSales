import { api, ready } from "../api.js";
import { $, naira, run, requireLogin } from "../ui.js";

const reference = new URLSearchParams(location.search).get("reference");
const box = $("#result");

run(async () => {
  await ready;
  if (!requireLogin()) return;
  if (!reference) return location.replace("orders.html");

  const { paid, order } = await api(
    `/payments/verify/${encodeURIComponent(reference)}`,
  );
  box.innerHTML = paid
    ? `<p class="eyebrow">Payment confirmed</p><h1>Thank you. Your payment went through.</h1><p class="muted">Your order has been confirmed by the payment service.</p><hr><div class="row"><span class="muted">Order total</span><strong class="price">${naira(order.total)}</strong></div><a class="btn" href="orders.html">View my orders</a><a href="index.html#shop">Continue shopping</a>`
    : `<p class="eyebrow">Payment update</p><h1>Payment not completed yet.</h1><p class="muted">We could not confirm this payment. Your order details may still be available in My Orders, where you can review the status and try again if payment is pending.</p><a class="btn" href="orders.html">Go to my orders</a><a href="index.html#shop">Return to the shop</a>`;
});
