import { mkdir, writeFile, cp } from 'node:fs/promises';
import { renderArt } from './art.mjs';

const projects = [
  { slug: 'cobalt-current', title: 'Cobalt Current', medium: 'Motion study', image: 0, copy: 'A continuous metallic surface turns through a narrow field of light. Glints travel across the folds, giving a still object the feeling of momentum.' },
  { slug: 'soft-signal', title: 'Soft Signal', medium: 'Visual identity study', image: 1, copy: 'A single blue form becomes a flexible graphic system. Scaling, cropping and repeating it changes the rhythm while keeping the same visual signature.' },
  { slug: 'afterimage', title: 'Afterimage', medium: 'Digital art study', image: 2, copy: 'Silvery folds emerge from a darker field. Tight reflections and deep shadows make the silhouette feel different at every scale.' }
];
const navigation = [['', 'Home'], ['work/', 'Work'], ['studio/', 'Studio'], ['contact/', 'Contact']];
const brand = '<span class="wordmark">DINAMI<span>.</span>VS</span>';
const link = (href, label, className = 'button') => `<a class="${className}" href="${href}">${label}</a>`;
const art = (i, options = '') => `<img src="/assets/study-${i}.png" width="900" height="900" alt="" ${options}>`;

function layout(title, description, active, content) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#080b13">
  <meta name="description" content="${description}">
  <title>${title === 'Home' ? 'DINAMI.VS — Design in motion' : title + ' — DINAMI.VS'}</title>
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="icon" href="/assets/study-0.png" type="image/png">
  <script type="module" src="/assets/site.js"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="header" id="top">
    <a href="/" aria-label="DINAMI.VS home">${brand}</a>
    <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="site-nav" hidden>Menu</button>
    <nav id="site-nav" aria-label="Main navigation">
      ${navigation.map(([path, label]) => `<a href="/${path}" ${active === label ? 'class="active"' + (title === label ? ' aria-current="page"' : '') : ''}>${label}</a>`).join('')}
    </nav>
  </header>
  <main id="main">${content}</main>
  <footer class="footer">
    <div><a href="/" aria-label="DINAMI.VS home">${brand}</a><p>Design in motion.</p></div>
    <nav aria-label="Footer navigation">${navigation.slice(1).map(([path, label]) => link('/' + path, label, 'text-link')).join('')}</nav>
    <a class="text-link" href="#top">Back to top</a>
  </footer>
</body>
</html>`;
}

function projectGrid() {
  return `<div class="project-grid">${projects.map(project => `
    <a class="project reveal" href="/work/${project.slug}/">
      <div class="project-art art-${project.image}">${art(project.image, 'loading="lazy"')}</div>
      <div class="project-caption"><div><h3>${project.title}</h3><p>${project.medium}</p></div><span aria-hidden="true">+</span></div>
    </a>`).join('')}</div>`;
}

const home = `
  <section class="hero" data-parallax aria-labelledby="hero-title">
    <div class="hero-visual" aria-hidden="true"><div class="halo"></div><div class="orbit"></div><div class="hero-object">${art(0, 'fetchpriority="high"')}</div></div>
    <div class="hero-content">
      <p class="kicker">DINAMI.VS <span></span> Visual experiments</p>
      <h1 id="hero-title" class="hero-title"><span>Design</span><span>in motion.</span></h1>
      <p class="hero-description">An exploration of visual identity, digital form and the energy between frames.</p>
      ${link('/work/', 'Explore the work', 'button button-primary')}
    </div>
    <div class="hero-bottom"><a href="#selected-work">Scroll to explore</a><span>COBALT CURRENT / MOTION STUDY</span></div>
  </section>
  <section id="selected-work" class="section">
    <div class="section-heading reveal"><div><p class="kicker">Concept collection</p><h2>Selected work</h2></div>${link('/work/', 'View all studies', 'text-link')}</div>
    ${projectGrid()}
  </section>
  <section class="statement"><div class="reveal"><p class="kicker">The studio</p><h2>Form, light<br>and rhythm.</h2>${link('/studio/', 'Explore the approach', 'button')}</div></section>`;

const work = `
  <section class="page-intro"><p class="kicker">Concept collection</p><h1>Selected<br>work.</h1><p>Three visual studies in light, material and motion.</p></section>
  <section class="section work-grid" aria-label="All studies">${projectGrid()}</section>`;

const studio = `
  <section class="page-intro studio-intro"><p class="kicker">Studio</p><h1>Built around<br>movement.</h1><p>DINAMI.VS explores how a visual identity can change across still images, motion and interactive screens.</p></section>
  <section class="section studio-body">
    <div class="studio-panel art-2 reveal">${art(2, 'loading="lazy"')}</div>
    <div class="principles reveal">
      <h2>The approach</h2>
      <details open><summary>Form</summary><p>A strong silhouette gives an image its character at any scale.</p></details>
      <details><summary>Light</summary><p>Color, reflection and shadow set the mood and guide the eye.</p></details>
      <details><summary>Rhythm</summary><p>Motion marks transitions and draws attention to what changes.</p></details>
    </div>
  </section>
  <section class="statement"><div class="reveal"><p class="kicker">Project brief</p><h2>What are<br>you making?</h2>${link('/contact/', 'Prepare a brief', 'button')}</div></section>`;

const contact = `
  <section class="page-intro"><p class="kicker">Project brief</p><h1>Start with<br>an idea.</h1><p>Outline what you’re making and download a copy of your brief for sharing.</p></section>
  <section class="section contact-section" aria-labelledby="brief-title">
    <h2 id="brief-title">Your brief</h2>
    <form id="brief" hidden>
      <label>Project name<input name="project" required maxlength="120" autocomplete="off"></label>
      <label>Focus<select name="focus"><option>Visual identity</option><option>Motion</option><option>Digital experience</option><option>Other</option></select></label>
      <label class="wide">What should the project achieve?<textarea name="idea" required maxlength="4000" rows="5"></textarea></label>
      <div class="wide form-actions"><button class="button button-primary" type="submit">Download brief</button><p role="status"></p></div>
    </form>
    <noscript><p>Enable JavaScript to create and download a brief.</p></noscript>
  </section>`;

function projectPage(project, next) {
  return `
  <section class="page-intro project-intro">${link('/work/', 'All studies', 'text-link')}<p class="kicker">${project.medium}</p><h1>${project.title}.</h1><p>${project.copy}</p></section>
  <figure class="detail-art art-${project.image}" data-parallax><div class="hero-object">${art(project.image, 'fetchpriority="high"')}</div><figcaption>Original concept study</figcaption></figure>
  <section class="section next-study"><p class="kicker">Next study</p><h2>${link('/work/' + next.slug + '/', next.title, 'text-link')}</h2></section>`;
}

async function page(route, title, description, active, html) {
  const directory = new URL('../dist/' + route, import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), layout(title, description, active, html));
}

const assets = new URL('../dist/assets/', import.meta.url);
await mkdir(assets, { recursive: true });
await Promise.all(['site.css', 'site.js'].map(file =>
  cp(new URL('../src/' + file, import.meta.url), new URL(file, assets))
));
await Promise.all([
  page('', 'Home', 'DINAMI.VS visual experiments in identity, digital form and motion.', 'Home', home),
  page('work/', 'Work', 'A collection of original DINAMI.VS concept studies.', 'Work', work),
  page('studio/', 'Studio', 'The visual principles behind DINAMI.VS.', 'Studio', studio),
  page('contact/', 'Contact', 'Create and download a DINAMI.VS project brief.', 'Contact', contact),
  ...projects.map((project, i) => page('work/' + project.slug + '/', project.title, project.copy, 'Work', projectPage(project, projects[(i + 1) % projects.length])))
]);
for (const {image} of projects) await writeFile(new URL('study-' + image + '.png', assets), renderArt(image));
console.log('Built seven pages and three original artworks in dist/.');
