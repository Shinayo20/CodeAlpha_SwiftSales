import { api, ready } from "../api.js";
import { $, esc, naira, run, requireLogin, updateCartCount } from "../ui.js";

const box = $("#cart");
const placeholder = "images/product-placeholder.svg";

const line = (
  item,
) => `<article class="card cart-line" data-id="${esc(item.productId)}">
  <img class="thumb" src="${esc(item.image || placeholder)}" alt="${esc(item.name || "Product image")}">
  <div><h3>${esc(item.name ?? "Removed product")}</h3>
    ${item.price === null ? "" : `<p class="muted">${naira(item.price)} each</p>`}
    ${item.issue === "unavailable" ? '<p class="warning">This product is no longer available.</p>' : ""}
    ${item.issue === "insufficient_stock" ? `<p class="warning">Only ${Number(item.stock) || 0} left in stock.</p>` : ""}
  </div>
  <label class="qty-label">Qty<input class="qty" type="number" min="1" max="${Math.max(1, Number(item.stock) || 99)}" value="${Number(item.quantity) || 1}" aria-label="Quantity for ${esc(item.name)}" ${item.issue === "unavailable" ? "disabled" : ""}></label>
  <strong class="line-total">${naira(item.lineTotal)}</strong>
  <button type="button" class="btn btn-danger btn-small remove" aria-label="Remove ${esc(item.name)}">Remove</button>
</article>`;

function render(cart) {
  if (!cart.items.length) {
    box.innerHTML = `<div class="empty-state"><h2>Your cart is taking a break.</h2><p>You haven't added anything yet. Explore the catalogue and come back when you've found something you like.</p><a class="btn" href="index.html#shop">Browse products</a></div>`;
    return;
  }
  box.innerHTML = `<div class="stack">${cart.items.map(line).join("")}
    <section class="cart-summary"><div><p class="muted">Cart subtotal</p><h2>${naira(cart.subtotal)}</h2><p class="form-note">Delivery details and any applicable charges are confirmed during checkout.</p></div>
      <div class="row"><button id="clear" type="button" class="btn btn-light">Clear cart</button>${cart.hasIssues ? '<span class="warning">Resolve the item issues above to continue.</span>' : '<a class="btn" href="checkout.html">Continue to checkout →</a>'}</div>
    </section></div>`;
}

async function change(path, options) {
  const { cart } = await api(path, options);
  render(cart);
  await updateCartCount();
}

box.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const id = button.closest("[data-id]")?.dataset.id;
  if (button.id === "clear") {
    if (!confirm("Remove every item from your cart?")) return;
    return run(() => change("/carts", { method: "DELETE" }), button);
  }
  if (!id) return;
  run(
    () =>
      change(`/carts/items/${encodeURIComponent(id)}`, { method: "DELETE" }),
    button,
  );
});

box.addEventListener("change", (event) => {
  if (!event.target.matches(".qty")) return;
  const id = event.target.closest("[data-id]")?.dataset.id;
  const quantity = Number(event.target.value);
  if (!id) return;
  run(async () => {
    try {
      if (!Number.isInteger(quantity) || quantity < 1)
        throw new Error("Enter a quantity of at least one.");
      await change(`/carts/items/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: { quantity },
      });
    } catch (error) {
      await change("/carts");
      throw error;
    }
  });
});

run(async () => {
  await ready;
  if (requireLogin()) await change("/carts");
});
