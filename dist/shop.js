"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-navigation");

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  navigation.classList.toggle("is-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

const products = new Map();
const categoryGroups = new Map();
const cards = document.querySelectorAll(".product-card");
const filters = document.querySelectorAll("[data-filter]");
const search = document.querySelector("#product-search");
const filterStatus = document.querySelector("#filter-status");
const resetFilters = document.querySelector(".reset-filters");
const emptyCatalog = document.querySelector(".catalog-empty");
let selectedCategory = "";

function normalizeSearch(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

function updateCatalog() {
  const terms = normalizeSearch(search.value);
  let visibleCount = 0;

  for (const product of products.values()) {
    const inCategory = !selectedCategory || product.category === selectedCategory;
    product.card.hidden = !inCategory || !terms.every((term) => product.searchable.includes(term));
    if (!product.card.hidden) visibleCount += 1;
  }

  filterStatus.textContent = `${visibleCount} ${visibleCount === 1 ? "product" : "products"}`;
  resetFilters.hidden = !selectedCategory && search.value === "";
  emptyCatalog.hidden = visibleCount !== 0;
}

function selectCategory(category) {
  selectedCategory = category;
  filters.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === selectedCategory));
  });
  updateCatalog();
}

const productDialog = document.querySelector("#product-dialog");
const productTitle = document.querySelector("#product-dialog-title");
const productCategory = document.querySelector("#product-dialog-category");
const productPrice = document.querySelector("#product-dialog-price");
const productDescription = document.querySelector("#product-dialog-description");
const productQuestions = document.querySelector("#product-dialog-list");
const productEnquiry = document.querySelector("#product-enquiry");

const enquiryDialog = document.querySelector("#enquiry-dialog");
const form = document.querySelector("#enquiry-form");
const categorySelect = document.querySelector("#enquiry-product");
const questionInput = document.querySelector("#enquiry-question");
const messagePreview = document.querySelector("#enquiry-preview");

filters.forEach((button) => {
  const group = document.createElement("optgroup");
  group.label = button.querySelector("strong").textContent;
  categoryGroups.set(button.dataset.filter, group);
  categorySelect.append(group);

  button.addEventListener("click", () => {
    selectCategory(selectedCategory === button.dataset.filter ? "" : button.dataset.filter);
  });
});

cards.forEach((card) => {
  const { product: id, category, keywords } = card.dataset;
  const name = card.querySelector("h3").textContent;
  const categoryLabel = card.querySelector(".category").textContent;
  const price = card.querySelector(".product-price");
  const description = card.querySelector(".product-description").textContent;
  const details = card.querySelector("template").content;
  products.set(id, {
    card,
    category,
    name,
    searchable: normalizeSearch(`${name} ${categoryLabel} ${keywords}`).join(" ")
  });

  const option = document.createElement("option");
  option.value = id;
  option.textContent = name;
  categoryGroups.get(category).append(option);

  const button = card.querySelector("[data-details]");
  button.hidden = false;
  button.addEventListener("click", () => {
    productTitle.textContent = name;
    productCategory.textContent = categoryLabel;
    productPrice.textContent = price.textContent;
    productPrice.classList.toggle("price-on-request", price.classList.contains("price-on-request"));
    productDescription.textContent = description;
    productQuestions.replaceChildren(details.cloneNode(true));
    productEnquiry.dataset.selection = id;
    productDialog.showModal();
  });
});

search.addEventListener("input", updateCatalog);
resetFilters.addEventListener("click", () => {
  search.value = "";
  selectCategory("");
  search.focus();
});

document.querySelectorAll(".catalog-search, .departments, .catalog-toolbar").forEach((element) => {
  element.hidden = false;
});

function updatePreview() {
  const product = products.get(categorySelect.value);
  const question = questionInput.value.trim() || "Could you share available models and current prices?";
  const item = product ? ` I'm enquiring about ${product.name}.` : "";
  messagePreview.value = `Hello Gajanan Aqua and Home Appliances.${item} ${question}`;
}

function openEnquiry(productId = "") {
  categorySelect.value = productId;
  updatePreview();
  enquiryDialog.showModal();
}

const enquiryButton = document.querySelector("#open-enquiry");
enquiryButton.hidden = false;
enquiryButton.addEventListener("click", () => openEnquiry());
productEnquiry.addEventListener("click", () => {
  productDialog.close();
  openEnquiry(productEnquiry.dataset.selection);
});
form.addEventListener("input", updatePreview);

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
