const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('.site-nav');
const header = document.querySelector('.site-header');
const mobileLayout = matchMedia('(max-width: 760px)');
const navLinks = [...navigation.querySelectorAll('a')];
const sections = [...document.querySelectorAll('main > section[id]')];

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
}

menuButton.hidden = false;
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
navLinks.forEach((link) => link.addEventListener('click', () => {
  if (mobileLayout.matches) {
    setMenu(false);
    const target = document.querySelector(link.hash);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
}));
mobileLayout.addEventListener('change', () => setMenu(false));
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

let navigationFrame = 0;

function highlightSection() {
  const readingLine = header.getBoundingClientRect().bottom + 42;
  let currentSection = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= readingLine) currentSection = section;
  }
  navLinks.forEach((link) => {
    if (`#${currentSection.id}` === link.hash && !link.classList.contains('button')) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  navigationFrame = 0;
}

function queueNavigationUpdate() {
  if (!navigationFrame) navigationFrame = requestAnimationFrame(highlightSection);
}

window.addEventListener('scroll', queueNavigationUpdate, { passive: true });
window.addEventListener('resize', queueNavigationUpdate);
window.addEventListener('load', queueNavigationUpdate);
queueNavigationUpdate();

const trackingForm = document.querySelector('#tracking-form');
const trackingNumber = document.querySelector('#tracking-number');
const demoNumberButton = document.querySelector('#demo-number');
const demoNumber = demoNumberButton.textContent.trim();
const trackingResult = document.querySelector('#tracking-result');
const trackingTitle = document.querySelector('#tracking-result-title');
const trackingMessage = document.querySelector('#tracking-result-message');
const trackingSteps = document.querySelector('#tracking-steps');

trackingForm.querySelector('[type="submit"]').disabled = false;
demoNumberButton.disabled = false;
demoNumberButton.addEventListener('click', () => {
  trackingNumber.value = demoNumber;
  trackingNumber.setCustomValidity('');
  trackingForm.requestSubmit();
});

trackingNumber.addEventListener('input', () => {
  trackingNumber.setCustomValidity('');
  trackingResult.hidden = true;
});

trackingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const trackingCode = trackingNumber.value.trim().toUpperCase();
  if (!trackingCode) {
    trackingNumber.setCustomValidity('Masukkan nomor resi.');
    trackingNumber.reportValidity();
    return;
  }

  trackingNumber.value = trackingCode;
  const isDemo = trackingCode === demoNumber;
  trackingTitle.textContent = isDemo ? 'Simulasi: Dalam perjalanan' : 'Nomor resi demo tidak ditemukan';
  trackingMessage.textContent = isDemo
    ? `${demoNumber} · Contoh kiriman dari Jakarta ke Surabaya.`
    : `Pratinjau ini menampilkan simulasi untuk ${demoNumber}. Status kiriman asli belum tersedia.`;
  trackingSteps.hidden = !isDemo;
  trackingResult.hidden = false;
  trackingResult.focus();
});

const quoteForm = document.querySelector('#quote-form');
const service = document.querySelector('#service');
const quoteResult = document.querySelector('#quote-result');
const quoteText = document.querySelector('#quote-text');
const quoteStatus = document.querySelector('#quote-status');

function clearQuoteResult() {
  quoteResult.hidden = true;
  quoteStatus.textContent = '';
}

quoteForm.querySelector('[type="submit"]').disabled = false;
quoteForm.addEventListener('input', (event) => {
  event.target.setCustomValidity('');
  clearQuoteResult();
});

document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    service.value = link.dataset.service;
    clearQuoteResult();
  });
});

quoteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = ['origin', 'destination', 'cargo'];
  for (const name of fields) {
    const field = quoteForm.elements.namedItem(name);
    if (!field.value.trim()) {
      field.setCustomValidity('Isi bagian ini untuk membuat draf.');
      field.reportValidity();
      return;
    }
  }

  const formData = new FormData(quoteForm);
  const origin = formData.get('origin').trim();
  const destination = formData.get('destination').trim();
  const cargo = formData.get('cargo').trim();
  quoteText.value = [
    'Permintaan Penawaran — Danelo Logistic',
    '',
    `Jenis layanan: ${formData.get('service')}`,
    `Kota asal: ${origin}`,
    `Kota tujuan: ${destination}`,
    '',
    'Detail muatan',
    cargo,
  ].join('\n');
  quoteResult.hidden = false;
  quoteText.focus();
});

document.querySelector('#copy-quote').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(quoteText.value);
    quoteStatus.textContent = 'Draf disalin.';
  } catch {
    quoteText.focus();
    quoteText.select();
    quoteStatus.textContent = 'Teks draf dipilih. Gunakan perintah salin pada perangkat Anda.';
  }
});

document.querySelector('#download-quote').addEventListener('click', () => {
  const file = new Blob([quoteText.value], { type: 'text/plain;charset=utf-8' });
  const downloadUrl = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = 'draf-penawaran-danelo.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  quoteStatus.textContent = 'Unduhan draf dimulai.';
});
