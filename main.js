// Menú móvil y envío del formulario
const toggle = document.querySelector('.nav__toggle');
const menu = document.getElementById('menu');
toggle.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  menu.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// Envía la consulta por Web3Forms sin salir de la página
const form = document.getElementById('form');
const formStatus = document.getElementById('form-status');
const formBtn = form.querySelector('[type="submit"]');
const formBtnText = formBtn.textContent;
const WHATSAPP = 'https://wa.me/5491131206471';

function showStatus(type, text) {
  formStatus.className = `form__status form__status--${type}`;
  formStatus.textContent = text;
  if (type === 'error') {
    const a = document.createElement('a');
    a.href = WHATSAPP;
    a.textContent = 'escribinos por WhatsApp';
    formStatus.append(' Probá de nuevo o ', a, '.');
  }
  formStatus.focus({ preventScroll: true });
  formStatus.scrollIntoView({ block: 'nearest' });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (formBtn.disabled) return;
  const data = Object.fromEntries(new FormData(form));
  data.subject = `Consulta web: ${data.servicio || data.tipo} · ${data.nombre}`;
  // Si dejó un email, "Responder" en Gmail le contesta directo a esa persona
  const contacto = data.contacto.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto)) data.replyto = contacto;

  formStatus.className = 'form__status';
  formStatus.textContent = '';
  formBtn.disabled = true;
  formBtn.textContent = 'Enviando…';
  try {
    const res = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });
    const out = await res.json();
    if (!res.ok || !out.success) throw new Error(out.message || `HTTP ${res.status}`);
    form.reset();
    showStatus('ok', '¡Consulta enviada! Te respondemos a la brevedad.');
  } catch (err) {
    console.error('No se pudo enviar la consulta:', err);
    showStatus('error', 'No pudimos enviar la consulta.');
  } finally {
    formBtn.disabled = false;
    formBtn.textContent = formBtnText;
  }
});

document.getElementById('y').textContent = new Date().getFullYear();

// Pestañas de "Cómo ayudamos"
const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(id, focus) {
  tabs.forEach(t => {
    const on = t.id === 't-' + id;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    if (on && focus) t.focus();
  });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(t.id.slice(2)));
  t.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    selectTab(n.id.slice(2), true);
  });
});
document.querySelectorAll('[data-tab]').forEach(a => a.addEventListener('click', () => selectTab(a.dataset.tab)));
