"use strict";

const products = {
  ro: {
    name: "RO water purifiers",
    category: "Water purifiers",
    description: "Reverse osmosis is one option to consider when a water test shows elevated dissolved solids. The right treatment depends on what is in your water.",
    questions: [
      "Is this model suitable for my water source and test results?",
      "What storage capacity and installation space does it need?",
      "How much do replacement filters cost?"
    ]
  },
  uv: {
    name: "UV and UF purifiers",
    category: "Water purifiers",
    description: "UV and UF use different technologies. A water test can help you work out which type of treatment you need.",
    questions: [
      "Which type is suitable for my water test results?",
      "Does the model need a power supply or a minimum water pressure?",
      "What routine maintenance should I plan for?"
    ]
  },
  mixer: {
    name: "Mixer grinders",
    category: "Kitchen appliances",
    description: "Think about what you make most often, from dry spice mixes to wet pastes and batters. Jar capacity and blade design vary by model.",
    questions: [
      "Which jars and blades come with this model?",
      "What batch size is each jar designed for?",
      "Are spare jars and blades available?"
    ]
  },
  "air-fryer": {
    name: "Air fryers",
    category: "Kitchen appliances",
    description: "Compare basket size, available counter space and how easily the parts can be cleaned.",
    questions: [
      "What is the usable basket capacity?",
      "How much clearance does it need on the counter?",
      "Which parts can be removed for cleaning?"
    ]
  },
  "washing-machine": {
    name: "Washing machines",
    category: "Home appliances",
    description: "Choose a capacity for your typical load and check whether a top-loading or front-loading design fits the available space.",
    questions: [
      "What are the dimensions, including space for the door or lid?",
      "What power, water inlet and drainage connections does it need?",
      "Which wash cycles and warranty terms come with it?"
    ]
  },
  fridge: {
    name: "Refrigerators",
    category: "Home appliances",
    description: "Compare the fridge and freezer compartments for the way you store food. Check how much space the doors need to open.",
    questions: [
      "What are the usable fridge and freezer capacities?",
      "How much ventilation space does the model need?",
      "What is the model's energy rating?"
    ]
  }
};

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

const filterButtons = document.querySelectorAll("[data-filter]");
const cards = document.querySelectorAll(".product-card");
const filterStatus = document.querySelector("#filter-status");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });

    let count = 0;
    cards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
      if (!card.hidden) count += 1;
    });

    filterStatus.textContent = `Showing ${count} product categories.`;
  });
});

const productDialog = document.querySelector("#product-dialog");
const productTitle = document.querySelector("#product-dialog-title");
const productCategory = document.querySelector("#product-dialog-category");
const productDescription = document.querySelector("#product-dialog-description");
const productQuestions = document.querySelector("#product-dialog-list");
const productEnquiry = document.querySelector("#product-enquiry");

document.querySelectorAll("[data-product]").forEach((button) => {
  const productId = button.dataset.product;
  const product = products[productId];
  button.setAttribute("aria-label", `View details for ${product.name}`);

  button.addEventListener("click", () => {
    productTitle.textContent = product.name;
    productCategory.textContent = product.category;
    productDescription.textContent = product.description;
    productQuestions.replaceChildren(...product.questions.map((question) => {
      const item = document.createElement("li");
      item.textContent = question;
      return item;
    }));

    productEnquiry.dataset.selection = productId;
    productDialog.showModal();
  });
});

const enquiryDialog = document.querySelector("#enquiry-dialog");
const form = document.querySelector("#enquiry-form");
const categorySelect = document.querySelector("#enquiry-product");
const questionInput = document.querySelector("#enquiry-question");
const messagePreview = document.querySelector("#enquiry-preview");
const copyStatus = document.querySelector("#copy-status");

function updatePreview() {
  const product = products[categorySelect.value];
  const item = product ? product.name.toLowerCase() : "your products";
  const question = questionInput.value.trim() || "Could you share available models and current prices?";
  messagePreview.value = `Hello Gajanan Aqua and Home Appliances, I’m interested in ${item}. ${question}`;
  copyStatus.textContent = "";
}

function openEnquiry(productId = "") {
  categorySelect.value = productId;
  updatePreview();
  enquiryDialog.showModal();
}

document.querySelector("#open-enquiry").addEventListener("click", () => openEnquiry());
productEnquiry.addEventListener("click", () => {
  productDialog.close();
  openEnquiry(productEnquiry.dataset.selection);
});
form.addEventListener("input", updatePreview);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await navigator.clipboard.writeText(messagePreview.value);
    copyStatus.textContent = "Enquiry copied.";
  } catch {
    messagePreview.focus();
    messagePreview.select();
    copyStatus.textContent = "Message selected. Use your device’s copy command.";
  }
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
