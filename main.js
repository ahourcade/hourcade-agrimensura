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
  const asunto = `Consulta web: ${d.get('servicio')} · ${d.get('nombre')}`;
  const cuerpo = `Nombre: ${d.get('nombre')}\nContacto: ${d.get('contacto')}\nServicio: ${d.get('servicio')}\n\n${d.get('mensaje') || ''}`;
  window.location.href = `mailto:info@hourcadeagrimensura.com.ar?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
});

document.getElementById('y').textContent = new Date().getFullYear();
