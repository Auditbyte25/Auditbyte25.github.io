// Add each Stripe Payment Link URL here to enable hosted checkout for that plan.
const plans = {
  starter: { name: 'Starter', price: 29, stripeLink: '' },
  team: { name: 'Team', price: 99, stripeLink: '' },
  scale: { name: 'Scale', price: 249, stripeLink: '' }
};

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
const cartButton = document.querySelector('.cart-button');
const cartDrawer = document.querySelector('.cart-drawer');
const backdrop = document.querySelector('.drawer-backdrop');
const cartContent = document.querySelector('.cart-content');
const cartSummary = document.querySelector('.cart-summary');
const checkoutButton = document.querySelector('.checkout-button');
const checkoutNote = document.querySelector('.checkout-note');
const toast = document.querySelector('.toast');
let selectedPlan = null;
let toastTimer;
let previouslyFocusedElement = null;

document.querySelector('#year').textContent = new Date().getFullYear();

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

function openCart() {
  previouslyFocusedElement = document.activeElement;
  cartDrawer.classList.add('is-open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  cartDrawer.inert = false;
  backdrop.hidden = false;
  document.body.classList.add('cart-open');
  cartDrawer.querySelector('.drawer-close').focus();
}

function closeCart() {
  cartDrawer.classList.remove('is-open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  cartDrawer.inert = true;
  backdrop.hidden = true;
  document.body.classList.remove('cart-open');
  if (previouslyFocusedElement instanceof HTMLElement) previouslyFocusedElement.focus();
}

function renderCart() {
  const count = selectedPlan ? 1 : 0;
  document.querySelector('.cart-count').textContent = String(count);
  document.querySelector('.drawer-count').textContent = `(${count})`;
  cartContent.innerHTML = '';
  cartSummary.hidden = !selectedPlan;

  if (!selectedPlan) {
    cartContent.innerHTML = '<div class="empty-cart"><span class="empty-cart-icon" aria-hidden="true">↗</span><h3>Your next step starts here.</h3><p>Choose a Linklayer plan and it’ll show up here.</p><button class="continue-shopping" type="button">Explore plans <span aria-hidden="true">↓</span></button></div>';
    cartContent.querySelector('.continue-shopping').addEventListener('click', () => {
      closeCart();
      document.querySelector('#plans').scrollIntoView({ behavior: 'smooth' });
    });
    return;
  }

  const plan = plans[selectedPlan];
  const card = document.querySelector(`[data-plan-card="${selectedPlan}"]`);
  const description = card.querySelector('.plan-description').textContent;
  cartContent.innerHTML = `
    <article class="cart-item">
      <div class="cart-item-mark" aria-hidden="true">✳</div>
      <div class="cart-item-info"><h3>Linklayer ${plan.name}</h3><p>${description}</p><span>Monthly subscription</span></div>
      <strong>$${plan.price}<small> / mo</small></strong>
    </article>`;
  document.querySelector('.cart-total').textContent = `$${plan.price} / mo`;
  checkoutButton.innerHTML = plan.stripeLink
    ? 'Continue to secure checkout <span aria-hidden="true">↗</span>'
    : 'Request invoice <span aria-hidden="true">↗</span>';
  checkoutNote.textContent = plan.stripeLink
    ? 'Monthly billing. Payment is handled securely by Stripe.'
    : 'Stripe checkout is not connected yet. We’ll email secure payment steps after your request.';
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('is-visible');
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

document.querySelectorAll('[data-add-plan]').forEach((button) => {
  button.addEventListener('click', () => {
    selectedPlan = button.dataset.addPlan;
    renderCart();
    openCart();
    showToast(`${plans[selectedPlan].name} added to your cart`);
  });
});

cartButton.addEventListener('click', openCart);
document.querySelector('.drawer-close').addEventListener('click', closeCart);
backdrop.addEventListener('click', closeCart);
document.querySelector('.remove-plan').addEventListener('click', () => {
  selectedPlan = null;
  renderCart();
});

checkoutButton.addEventListener('click', () => {
  if (!selectedPlan) return;

  const plan = plans[selectedPlan];
  if (plan.stripeLink) {
    window.location.assign(plan.stripeLink);
    return;
  }

  const subject = encodeURIComponent(`Linklayer ${plan.name} plan request`);
  const body = encodeURIComponent(
    `Hello Linklayer team,\n\nI'd like to purchase the ${plan.name} plan at $${plan.price}/month.\n\nPlease send me the next steps for secure payment and account setup.\n`
  );
  window.location.href = `mailto:hello@linklayer.dev?subject=${subject}&body=${body}`;
});

document.addEventListener('keydown', (event) => {
  if (!cartDrawer.classList.contains('is-open')) return;
  if (event.key === 'Escape') {
    closeCart();
    return;
  }
  if (event.key === 'Tab') {
    const focusable = [...cartDrawer.querySelectorAll('button:not([disabled]), a[href]')];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
