import { products } from "../data/portfolio.js";
const grid = document.querySelector('#product-grid');
const dialog = document.querySelector('#product-dialog');
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  const group = button.dataset.filter;
  document.querySelectorAll('.filter').forEach(filter => { const active = filter === button; filter.classList.toggle('active', active); filter.setAttribute('aria-pressed', String(active)); });
  let count = 0;
  document.querySelectorAll('.product-card').forEach(card => { card.hidden = group !== 'all' && card.dataset.group !== group; if (!card.hidden) count++; });
  const resultCount = document.querySelector('#result-count');
  if (resultCount) resultCount.textContent = `${count} product${count === 1 ? '' : 's'}`;
}));

document.querySelector('main').addEventListener('click', event => {
  const trigger = event.target.closest('[data-product]');
  if (!trigger || typeof dialog.showModal !== 'function') return;
  if (trigger.matches('a') && (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
  const product = products.find(item => item.id === trigger.dataset.product);
  if (!product) return;
  dialog.querySelector('#detail-title').textContent = product.name;
  dialog.querySelector('.detail-kind').textContent = product.kind;
  const icon = dialog.querySelector('.detail-icon');
  if (product.iconSrc) {
    icon.style.removeProperty('--icon-x');
    icon.style.background = `url("${product.iconSrc}") center / contain no-repeat`;
  } else {
    icon.style.removeProperty('background');
    icon.style.setProperty('--icon-x', product.icon);
  }
  dialog.querySelector('.detail-status').textContent = product.status;
  dialog.querySelector('.detail-description').textContent = product.description;
  dialog.querySelector('.detail-platform').textContent = product.platform;
  dialog.querySelector('.detail-availability').textContent = product.availability;
  dialog.querySelector('.detail-note').textContent = product.note;
  const site = product.id === "gateway" ? "" : "https://sureforgetech.com";
  dialog.querySelector('.detail-docs').href = `${site}/docs/${product.docs}/`;
  dialog.querySelector('.detail-page').href = `${site}/products/${product.id}/`;
  dialog.showModal();
  event.preventDefault();
});
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close(); } });

