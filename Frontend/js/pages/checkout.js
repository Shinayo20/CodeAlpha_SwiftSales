import { api, ready } from "../api.js";
import { $, esc, naira, run, onSubmit, requireLogin, payOrder } from "../ui.js";

// The same key is sent if the user retries, so an order is never created twice
const getKey = () => {
  const key = sessionStorage.getItem("orderKey") || crypto.randomUUID();
  sessionStorage.setItem("orderKey", key);
  return key;
};

onSubmit($("#checkout"), async (shipping) => {
  const { order } = await api("/orders", {
    method: "POST",
    body: { idempotencyKey: getKey(), shipping },
  });
  sessionStorage.removeItem("orderKey");

  try {
    await payOrder(order._id);
  } catch (error) {
    //The order exists, so they can pay it later from My Orders
    alert(`Order saved, but the payment did not start: ${error.message}`);
    location.href = "orders.html";
  }
});

run(async () => {
  await ready;

  if (!requireLogin()) return;

  const { cart } = await api("/carts");
  if (!cart.items.length || cart.hasIssues)
    return location.replace("cart.html");

  $("#summary").innerHTML = `      <h2>Order summary</h2>
      ${cart.items
        .map(
          (i) =>
            `<p class="row"><span>${esc(i.name)} × ${i.quantity}</span><span>${naira(i.lineTotal)}</span></p>`,
        )
        .join("")}
      <hr>
      <p class="row price"><span>Total</span><span>${naira(cart.subtotal)}</span></p>`;
});
