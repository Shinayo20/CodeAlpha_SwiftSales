import { api, ready } from "../api.js";
import {
  $,
  esc,
  naira,
  run,
  onSubmit,
  toast,
  requireLogin,
  updateCartCount,
} from "../ui.js";

const id = new URLSearchParams(location.search).get("id");
const placeholder = "images/product-placeholder.svg";

run(async () => {
  if (!id) throw new Error("No product was selected.");
  const { product: p } = await api(`/products/${encodeURIComponent(id)}`);
  const images =
    Array.isArray(p.images) && p.images.length
      ? p.images
      : [{ url: placeholder }];
  const soldOut = Number(p.stock) < 1;

  $("#products").innerHTML = `<div class="split">
    <div class="product-gallery">
      <img id="mainImage" class="main-image" src="${esc(images[0]?.url || placeholder)}" alt="${esc(p.name)}">
      <div class="thumbs" aria-label="Product images">${images
        .map(
          (image, index) =>
            `<button type="button" class="thumb-button ${index === 0 ? "active" : ""}" data-image="${esc(image.url || placeholder)}" aria-label="View product image ${index + 1}"><img src="${esc(image.url || placeholder)}" alt=""></button>`,
        )
        .join("")}</div>
    </div>
    <div class="product-detail">
      <p class="eyebrow">${esc(p.category || "SwiftSales collection")}</p>
      <h1>${esc(p.name)}</h1>
      <p class="price">${naira(p.price)}</p>
      <p class="description">${esc(p.description)}</p>
      <div class="product-meta"><span class="meta-pill">${soldOut ? "Currently unavailable" : "In stock"}</span>${!soldOut && p.stock <= 5 ? `<span class="meta-pill">Only ${p.stock} remaining</span>` : ""}</div>
      <form id="addForm" class="add-form">
        <input class="qty" name="quantity" type="number" min="1" max="${Math.max(1, Number(p.stock))}" value="1" aria-label="Quantity" required ${soldOut ? "disabled" : ""}>
        <button class="btn" type="submit" ${soldOut ? "disabled" : ""}>${soldOut ? "Out of stock" : "Add to cart"}</button>
      </form>
      <div class="detail-assurance"><span>✓ Product availability is checked when you add to cart.</span><span>✓ Review your items and total before checkout.</span><span>✓ Payment is completed through the checkout flow.</span></div>
    </div>
  </div>`;

  document.querySelectorAll("[data-image]").forEach((button) => {
    button.addEventListener("click", () => {
      $("#mainImage").src = button.dataset.image;
      document
        .querySelectorAll("[data-image]")
        .forEach((item) => item.classList.toggle("active", item === button));
    });
  });

  onSubmit($("#addForm"), async ({ quantity }) => {
    await ready;
    if (!requireLogin()) return;
    const amount = Number(quantity);
    if (!Number.isInteger(amount) || amount < 1 || amount > p.stock) {
      throw new Error("Enter a valid quantity within the available stock.");
    }
    await api("/carts/items", {
      method: "POST",
      body: { productId: p._id, quantity: amount },
    });
    toast("Added to your cart");
    await updateCartCount();
  });
});
