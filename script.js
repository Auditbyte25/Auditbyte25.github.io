const productGrid = document.querySelector('#product-grid');
const productCards = [...productGrid.querySelectorAll('.product-card')];
const cartDrawer = document.querySelector('.cart-drawer');
const backdrop = document.querySelector('.drawer-backdrop');
const cartItems = document.querySelector('.cart-items');
const cartCount = document.querySelector('.cart-count');
const toast = document.querySelector('.toast');
const cartKey = 'good-goods-cart';
let toastTimeout;

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.flatMap((item) => {
      const card = productCards.find((product) => product.dataset.id === item.id);
      if (!card || !Number.isInteger(item.quantity) || item.quantity < 1) return [];
      return [{ ...productDetails(card), quantity: item.quantity }];
    });
  } catch {
    return [];
  }
}

let cart = readCart();

function saveCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch {
    showToast('Your browser could not save the bag.');
  }
}

function productDetails(card) {
  return {
    id: card.dataset.id,
    name: card.dataset.name,
    price: Number(card.dataset.price),
    image: card.dataset.image
  };
}

function money(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function renderCart() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = count;
  document.querySelector('.drawer-count').textContent = `(${count})`;
  cartItems.replaceChildren();

  for (const item of cart) {
    const row = document.createElement('article');
    row.className = 'cart-item';

    const image = document.createElement('img');
    image.src = item.image;
    image.alt = '';

    const details = document.createElement('div');
    details.className = 'cart-item-details';
    const name = document.createElement('h3');
    name.textContent = item.name;
    const price = document.createElement('p');
    price.textContent = money(item.price);

    const controls = document.createElement('div');
    controls.className = 'quantity-controls';
    controls.setAttribute('aria-label', `Quantity of ${item.name}`);
    for (const [label, change, text] of [['Decrease quantity', -1, '−'], ['Increase quantity', 1, '+']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.change = change;
      button.dataset.id = item.id;
      button.setAttribute('aria-label', label);
      button.textContent = text;
      controls.append(button);
      if (change === -1) {
        const quantity = document.createElement('span');
        quantity.textContent = item.quantity;
        controls.append(quantity);
      }
    }

    details.append(name, price, controls);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-item';
    remove.dataset.remove = item.id;
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${item.name} from bag`);
    row.append(image, details, remove);
    cartItems.append(row);
  }

  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  document.querySelector('.subtotal-row strong').textContent = money(subtotal);
  document.querySelector('.cart-empty').hidden = cart.length > 0;
  document.querySelector('.cart-footer').hidden = cart.length === 0;
  const remaining = Math.max(0, 75 - subtotal);
  document.querySelector('.shipping-progress').textContent = remaining
    ? `You're ${money(remaining)} away from free shipping.`
    : 'You unlocked free shipping. Nice one!';
  document.querySelector('.shipping-progress').classList.toggle('is-unlocked', remaining === 0);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

function addToCart(card) {
  const product = productDetails(card);
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`${product.name} added to your bag.`);
}

function filterProducts(category) {
  document.querySelector('#product-search').value = '';
  document.querySelectorAll('.filter-button').forEach((button) => {
    const selected = button.dataset.filter === category;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  productCards.forEach((card) => {
    card.hidden = category !== 'All' && card.dataset.category !== category;
  });
  document.querySelector('.empty-products').hidden = productCards.some((card) => !card.hidden);
}

document.querySelectorAll('.filter-button').forEach((button) => {
  button.addEventListener('click', () => filterProducts(button.dataset.filter));
});

document.querySelectorAll('[data-category-link]').forEach((link) => {
  link.addEventListener('click', () => filterProducts(link.dataset.categoryLink));
});

document.querySelector('#sort-products').addEventListener('change', (event) => {
  const sortBy = event.target.value;
  const sorted = [...productCards].sort((a, b) => {
    const difference = Number(a.dataset.price) - Number(b.dataset.price);
    return sortBy === 'price-high' ? -difference : sortBy === 'price-low' ? difference : productCards.indexOf(a) - productCards.indexOf(b);
  });
  sorted.forEach((card) => productGrid.append(card));
});

productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('.quick-add');
  if (button) addToCart(button.closest('.product-card'));
});

cartItems.addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) {
    cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
  } else {
    const changeButton = event.target.closest('[data-change]');
    if (!changeButton) return;
    const item = cart.find((entry) => entry.id === changeButton.dataset.id);
    if (!item) return;
    item.quantity += Number(changeButton.dataset.change);
    if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== item.id);
  }
  saveCart();
  renderCart();
});

function openCart() {
  renderCart();
  backdrop.hidden = false;
  cartDrawer.inert = false;
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('cart-open');
  document.querySelector('.close-cart').focus();
}

function closeCart() {
  backdrop.hidden = true;
  cartDrawer.setAttribute('aria-hidden', 'true');
  cartDrawer.inert = true;
  document.body.classList.remove('cart-open');
  document.querySelector('.cart-button').focus();
}

document.querySelector('.cart-button').addEventListener('click', openCart);
document.querySelector('.close-cart').addEventListener('click', closeCart);
backdrop.addEventListener('click', closeCart);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && cartDrawer.getAttribute('aria-hidden') === 'false') closeCart();
});
cartDrawer.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeCart();
});

document.querySelector('.checkout-button').addEventListener('click', () => {
  showToast('This sample shop is ready for a payment provider.');
});

const searchPanel = document.querySelector('.search-panel');
document.querySelector('.search-button').addEventListener('click', () => {
  searchPanel.hidden = !searchPanel.hidden;
  if (!searchPanel.hidden) document.querySelector('#product-search').focus();
});

searchPanel.addEventListener('submit', (event) => {
  event.preventDefault();
  const normalizedQuery = document.querySelector('#product-search').value.trim().toLowerCase();
  const match = productCards.some((card) => {
    const found = `${card.dataset.name} ${card.dataset.category}`.toLowerCase().includes(normalizedQuery);
    card.hidden = normalizedQuery.length > 0 && !found;
    return found;
  });
  document.querySelector('.empty-products').hidden = normalizedQuery.length === 0 || match;
  document.querySelectorAll('.filter-button').forEach((button) => {
    const selected = button.dataset.filter === 'All' && normalizedQuery.length === 0;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  searchPanel.hidden = true;
  document.querySelector('#shop').scrollIntoView({ behavior: 'smooth' });
});

document.querySelector('.newsletter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('.newsletter-message').textContent = 'Thanks for stopping by. Newsletter signup is coming soon.';
  event.currentTarget.reset();
});

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  navigation.classList.toggle('is-open', !isOpen);
});
navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();
renderCart();
