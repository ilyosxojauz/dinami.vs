const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');
const narrow = matchMedia('(max-width: 720px)');

function setMenu(open) {
  navigation.hidden = narrow.matches && !open;
  menu.hidden = !narrow.matches;
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}

setMenu(false);
narrow.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(navigation.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entering');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}

if (matchMedia('(pointer: fine)').matches) {
  for (const scene of document.querySelectorAll('[data-parallax]')) {
    scene.addEventListener('pointermove', event => {
      if (motion.matches) return;
      const bounds = scene.getBoundingClientRect();
      scene.style.setProperty('--shift-x', ((event.clientX - bounds.left) / bounds.width - .5) * 36 + 'px');
      scene.style.setProperty('--shift-y', ((event.clientY - bounds.top) / bounds.height - .5) * 26 + 'px');
    });
    scene.addEventListener('pointerleave', () => {
      scene.style.removeProperty('--shift-x');
      scene.style.removeProperty('--shift-y');
    });
  }
}

const form = document.querySelector('#brief');
if (form) {
  form.hidden = false;
  const status = form.querySelector('[role="status"]');
  const fields = ['project', 'idea'].map(name => form.elements.namedItem(name));
  for (const field of fields) {
    field.addEventListener('input', () => {
      field.setCustomValidity('');
      status.textContent = '';
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of fields) {
      field.setCustomValidity(field.value.trim() ? '' : 'Enter a value before downloading.');
    }
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const content = ['DINAMI.VS PROJECT BRIEF', '', 'Project: ' + data.get('project').trim(), 'Focus: ' + data.get('focus'), '', data.get('idea').trim(), ''].join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const download = document.createElement('a');
    download.href = url;
    download.download = 'dinami-project-brief.txt';
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Brief ready. Check your downloads.';
  });
}
