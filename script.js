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

document.querySelector('.copy-button').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const code = document.querySelector('.code-window code').innerText;
  try {
    await navigator.clipboard.writeText(code);
    button.textContent = 'Copied!';
    window.setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  } catch (error) {
    button.textContent = 'Copy unavailable';
    window.setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  }
});

document.querySelector('#year').textContent = new Date().getFullYear();
