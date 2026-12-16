// Menú móvil y armado del mail del formulario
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

const form = document.getElementById('form');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const asunto = `Consulta web: ${d.get('tipo')} · ${d.get('nombre')}`;
  const cuerpo = `Nombre: ${d.get('nombre')}\nContacto: ${d.get('contacto')}\nTipo de inmueble: ${d.get('tipo')}\nUbicación: ${d.get('ubicacion') || ''}\n\n${d.get('mensaje') || ''}`;
  window.location.href = `mailto:info@hourcadeagrimensura.com.ar?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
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
