import { api } from "../api.js";
import { $, esc, naira, run, onSubmit, renderPager } from "../ui.js";

const form = $("#filters");
const list = $("#products");
let filters = {};

const placeholder = "images/product-placeholder.svg";
const productCard = (p) => {
  const image = p.images?.[0]?.url || placeholder;
  const stock = Number(p.stock || 0);
  const stockText =
    stock < 1
      ? "Out of stock"
      : stock <= 5
        ? `Only ${stock} left`
        : "Available";
  return `<a class="product-card" href="product.html?id=${encodeURIComponent(p._id)}" aria-label="View ${esc(p.name)}">
    <div class="product-image"><img src="${esc(image)}" alt="${esc(p.name)}" loading="lazy"></div>
    <div class="product-info">
      <span class="product-category">${esc(p.category || "Product")}</span>
      <h3>${esc(p.name)}</h3>
      <div class="product-bottom"><div><p class="price">${naira(p.price)}</p><span class="stock-note ${stock > 0 && stock <= 5 ? "low" : ""}">${stockText}</span></div><span class="card-arrow" aria-hidden="true">↗</span></div>
    </div>
  </a>`;
};

async function load(page = 1) {
  const query = new URLSearchParams({ ...filters, page, limit: 12 });
  list.innerHTML =
    '<div class="empty-state"><p>Finding products for you…</p></div>';
  const data = await api(`/products?${query}`);
  const products = data.products || [];
  list.innerHTML =
    products.map(productCard).join("") ||
    '<div class="empty-state"><h2>No products found</h2><p>Try a different search, category or price range.</p><button type="button" class="btn btn-light" id="resetFilters">Clear filters</button></div>';
  $("#resultCount").textContent =
    `${data.total ?? products.length} product${(data.total ?? products.length) === 1 ? "" : "s"}`;
  $("#resetFilters")?.addEventListener("click", () => {
    form.reset();
    filters = {};
    run(() => load(1));
  });
  renderPager($("#pager"), data, (p) => run(() => load(p)));
}

onSubmit(form, async (values) => {
  for (const key of ["minPrice", "maxPrice"]) {
    if (values[key]) values[key] = Math.round(Number(values[key]) * 100);
  }
  filters = Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== ""),
  );
  await load(1);
});

$("#chips")?.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-category]");
  if (!chip) return;
  form.category.value = chip.dataset.category;
  form.requestSubmit();
  $("#shop").scrollIntoView({ behavior: "smooth" });
});

run(async () => {
  const { categories = [] } = await api("/products/categories");
  form.category.insertAdjacentHTML(
    "beforeend",
    categories
      .map(
        (category) =>
          `<option value="${esc(category)}">${esc(category)}</option>`,
      )
      .join(""),
  );
  if (categories.length) {
    $("#categoriesBox").hidden = false;
    $("#chips").innerHTML = categories
      .map(
        (category) =>
          `<button type="button" class="chip" data-category="${esc(category)}">${esc(category)}</button>`,
      )
      .join("");
  }
});
run(() => load());
