import { api, ready } from "../api.js";
import {
  $,
  esc,
  naira,
  run,
  onSubmit,
  toast,
  requireLogin,
  renderPager,
} from "../ui.js";

const form = $("#productForm");
const productList = $("#adminProducts");
const orderList = $("#adminOrders");

const NEXT_STATUS = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

let products = [];
let editingId = null;
let productPage = 1;
let orderPage = 1;

/* Products */

const productRow = (
  p,
) => `<article class="card row admin-row" data-id="${esc(p._id)}">
    <img class="thumb" src="${esc(p.images?.[0]?.url || "images/product-placeholder.svg")}" alt="${esc(p.name)}">
    <div class="admin-product-copy">
      <h3>${esc(p.name)}</h3>
      <p class="muted">${esc(p.category)} · ${naira(p.price)} · ${Number(p.stock)} in stock</p>
      ${p.isActive ? "" : '<p class="warning">Hidden from the shop</p>'}
    </div>
    <div class="row admin-actions">
      <button type="button" class="btn btn-light btn-small" data-action="edit">Edit</button>
      <button type="button" class="btn btn-small ${p.isActive ? "btn-danger" : "btn-light"}" data-action="${p.isActive ? "delete" : "restore"}">${p.isActive ? "Hide" : "Restore"}</button>
    </div>
  </article>`;

async function loadProducts(page = productPage) {
  productPage = page;
  const status = $("#statusFilter").value;
  const data = await api(
    `/products/admin/all?page=${page}&limit=10&status=${status}`,
  );
  products = data.products;
  productList.innerHTML =
    products.map(productRow).join("") ||
    '<div class="empty-state"><h2>No products in this view</h2><p>Add a listing or change the visibility filter.</p></div>';
  renderPager($("#productPager"), data, (p) => run(() => loadProducts(p)));
}

//reset- this runs when Clear is clicked, and after saving
form.addEventListener("reset", () => {
  editingId = null;
  $("#formTitle").textContent = "Add product";
});

function startEdit(product) {
  form.reset();
  editingId = product._id;
  $("#formTitle").textContent = `Edit: ${product.name}`;
  form.elements.name.value = product.name;
  form.description.value = product.description;
  form.price.value = product.price / 100;
  form.category.value = product.category;
  form.stock.value = product.stock;
  form.scrollIntoView({ behavior: "smooth" });
}

onSubmit(form, async () => {
  const body = new FormData(form);
  body.set("price", Math.round(form.price.value * 100)); // naira to kobo

  const files = form.images.files;
  if (!editingId && !files.length) throw new Error("Choose at least one image");
  if (!files.length) body.delete("images"); //keep the old images

  await api(editingId ? `/products/${editingId}` : "/products", {
    method: editingId ? "PATCH" : "POST",
    body,
  });
  toast("Product saved");
  form.reset();
  await loadProducts();
});

productList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { id } = button.closest("[data-id]").dataset;
  const { action } = button.dataset;

  if (action === "edit") return startEdit(products.find((p) => p._id === id));
  if (action === "delete" && !confirm("Delete this product?")) return;

  run(async () => {
    const options =
      action === "delete"
        ? { method: "DELETE" }
        : { method: "PATCH", body: { isActive: true } };
    await api(`/products/${id}`, options);
    await loadProducts();
  }, button);
});

$("#statusFilter").addEventListener("change", () => run(() => loadProducts(1)));

/* Orders */

const orderRow = (
  o,
) => `<div class="card row order-card" data-id="${esc(o._id)}">
    <div>
      <h3>${esc(o.shipping?.fullName || "Customer")}</h3>
      <p class="muted">${esc(o.shipping?.phone || "")} · ${esc(o.shipping?.address || "")}, ${esc(o.shipping?.city || "")}, ${esc(o.shipping?.state || "")}</p>
      <p>${(o.items || []).map((i) => `${esc(i.name)} × ${Number(i.quantity)}`).join(", ")}</p>
    </div>
    <strong>${naira(o.total)}</strong>
    <span class="status">${esc(o.status)}</span>
    <div>
      ${(NEXT_STATUS[o.status] || [])
        .map(
          (s) =>
            `<button type="button" class="btn btn-light btn-small" data-status="${esc(s)}">Mark ${esc(s)}</button>`,
        )
        .join(" ")}
    </div>
  </div>`;

async function loadOrders(page = orderPage) {
  orderPage = page;
  const data = await api(`/orders/admin/all?page=${page}&limit=10`);
  orderList.innerHTML =
    data.orders.map(orderRow).join("") ||
    '<div class="empty-state"><h2>No orders to display</h2><p>Customer orders will appear here when they are placed.</p></div>';
  renderPager($("#orderPager"), data, (p) => run(() => loadOrders(p)));
}

orderList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-status]");
  if (!button) return;
  const { id } = button.closest("[data-id]").dataset;
  const { status } = button.dataset;
  if (!confirm(`Mark this order as ${status}?`)) return;

  run(async () => {
    await api(`/orders/admin/${id}/status`, {
      method: "PATCH",
      body: { status },
    });
    await loadOrders();
  }, button);
});

/* Tabs */
const tabs = document.querySelectorAll("[data-tab]");
tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("btn-light", !selected);
      item.setAttribute("aria-selected", String(selected));
      $(`#${item.dataset.tab}`).hidden = !selected;
    });
  });
});

run(async () => {
  await ready;

  if (requireLogin("admin")) {
    await Promise.all([loadProducts(), loadOrders()]);
  }
});
