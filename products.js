import { getClient, escapeHtml, pageNav, pageFooter } from "./site-data.js";

const ORDER_FALLBACK = "https://www.instagram.com/cmhsprc/";
document.querySelector("#site-nav").innerHTML = pageNav("products");
document.querySelector("#site-footer").innerHTML = pageFooter();

function safeOrderUrl(value) {
  try {
    const url = new URL(String(value || ORDER_FALLBACK), window.location.href);
    return url.protocol === "https:" ? url.href : ORDER_FALLBACK;
  } catch (_error) { return ORDER_FALLBACK; }
}

function renderProduct(product, client) {
  const imageUrl = product.image_path
    ? client.storage.from("club-materials").getPublicUrl(product.image_path).data.publicUrl
    : "";
  const title = escapeHtml(product.name);
  const image = imageUrl
    ? '<img class="product-image" src="' + escapeHtml(imageUrl) + '" alt="' + title + '" loading="lazy">'
    : '<div class="product-image-placeholder" aria-hidden="true"><span>CMHSPRC</span></div>';
  const price = product.price_label
    ? '<p class="product-price">' + escapeHtml(product.price_label) + '</p>'
    : '<p class="product-price product-price-unspecified">Contact for price</p>';
  const options = product.options
    ? '<p class="product-options"><strong>Sizes / options:</strong> ' + escapeHtml(product.options) + '</p>'
    : "";
  const description = product.description
    ? '<p class="product-description">' + escapeHtml(product.description) + '</p>'
    : "";
  const action = product.is_available
    ? '<a class="product-order-button" href="' + escapeHtml(safeOrderUrl(product.order_url)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(product.order_label || "Order now") + ' <span aria-hidden="true">↗</span></a>'
    : '<span class="product-order-button unavailable" aria-disabled="true">Currently unavailable</span>';
  return '<article class="product-card"><div class="product-image-wrap">' + image + '</div><div class="product-card-content"><div class="product-title-row"><h3>' + title + '</h3><span class="product-stock' + (product.is_available ? ' available' : '') + '">' + (product.is_available ? 'Available' : 'Out of stock') + '</span></div>' + price + description + options + action + '</div></article>';
}

async function loadProducts() {
  const grid = document.querySelector("#product-grid");
  const status = document.querySelector("#products-status");
  try {
    const client = getClient();
    const { data, error } = await client.rpc("get_public_site_products");
    if (error) throw error;
    const products = data || [];
    grid.innerHTML = products.length
      ? products.map((product) => renderProduct(product, client)).join("")
      : '<p class="site-empty products-empty">No products are listed right now. Check back soon.</p>';
  } catch (error) {
    grid.innerHTML = "";
    status.textContent = "Products are not available right now. Please try again later.";
    console.error("Could not load club products:", error);
  }
}

loadProducts();
