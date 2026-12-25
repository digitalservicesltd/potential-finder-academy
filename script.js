'use strict';

document.documentElement.classList.add('js');

const menuToggle = document.querySelector('.nav__toggle');
const navMenu = document.querySelector('#navMenu');
const classSelect = document.querySelector('#classSelect');
const subjectSelect = document.querySelector('#subjectSelect');
const enquiryLink = document.querySelector('#enquiryLink');

function setMenuOpen(isOpen) {
    if (!menuToggle || !navMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    navMenu.classList.toggle('is-open', isOpen);
}

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
        setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    navMenu.addEventListener('click', (event) => {
        if (event.target.closest('a')) setMenuOpen(false);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });

    document.addEventListener('click', (event) => {
        if (
            menuToggle.getAttribute('aria-expanded') === 'true' &&
            !navMenu.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            setMenuOpen(false);
        }
    });
}

const subjectsForClass = (grade) => {
    if (grade >= 11) return ['Mathematics', 'Physics', 'Chemistry'];
    if (grade >= 6) return ['Mathematics', 'Science'];
    return [];
};

function updateEnquiryLink() {
    if (!classSelect || !subjectSelect || !enquiryLink) return;

    const grade = Number(classSelect.value);
    const subject = subjectSelect.value;
    const message = `Hello Potential Finder Academy, I would like to enquire about Class ${grade}${subject === 'All available subjects' ? '' : ' (' + subject + ')'}. Please share current subject availability, fees and batch timings.`;
    enquiryLink.href = `https://wa.me/918894868857?text=${encodeURIComponent(message)}`;
}

if (classSelect && subjectSelect && enquiryLink) {
    classSelect.addEventListener('change', () => {
        const grade = Number(classSelect.value);
        const availableSubjects = subjectsForClass(grade);
        subjectSelect.replaceChildren();

        const options = availableSubjects.length
            ? [...availableSubjects, 'All available subjects']
            : ['All available subjects'];

        options.forEach((subject) => {
            const option = document.createElement('option');
            option.value = subject;
            option.textContent = subject;
            subjectSelect.append(option);
        });

        updateEnquiryLink();
    });
    subjectSelect.addEventListener('change', updateEnquiryLink);
    updateEnquiryLink();
}

const currentYear = document.querySelector('#currentYear');
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

const header = document.querySelector('header');
const sections = [...document.querySelectorAll('main > section')];
const links = [...navMenu.querySelectorAll('a')];
function syncHeader() {
    header.classList.toggle('solid', window.scrollY > 40);
    const current = sections.filter(section => section.getBoundingClientRect().top <= 120).pop();
    for (const link of links) {
        if (link.hash === '#' + current?.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    }
}
window.addEventListener('scroll', syncHeader, { passive: true });
syncHeader();

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.animate([{opacity:0, transform:'translateY(26px)'}, {opacity:1, transform:'none'}],
                {duration:750, easing:'cubic-bezier(.22,.68,.26,1)'});
            observer.unobserve(entry.target);
        }
    }, { rootMargin:'0px 0px -5% 0px' });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}

const explorer = document.querySelector('#explorer');
const paletteList = document.querySelector('#editions');
const engraving = document.querySelector('#engraving');

// One small radial engraving per edition, drawn from a single repeated stroke.
const ornaments = {
    meridian: [6, 'M0-324C-160-220-160 220 0 324C160 220 160-220 0-324Z'],
    petals: [12, 'M0-360Q-180-160 0 0Q180-160 0-360Z'],
    compass: [8, 'M-70-180L0-383L70-180M0-383V-236'],
    quatrefoil: [4, 'M-207-207C-207-414 207-414 207-207'],
    prism: [6, 'M0-360L312 180H-312Z'],
    grid: [4, 'M-290-290H290V290M-265-265H265V265'],
    sundial: [60, 'M0-368V-314'],
};

function refreshEdition() {
    const [repeat, stroke] = ornaments[document.documentElement.dataset.motif];
    engraving.innerHTML = Array.from({length:repeat}, (_, i) =>
        '<path d="' + stroke + '" transform="rotate(' + (360*i/repeat) + ')"/>').join('');
    [...paletteList.children].forEach((button,i) => button.setAttribute('aria-pressed', i === editions.current));
}

editions.all.forEach(({name, tokens}, index) => {
    const button = document.createElement('button');
    const preview = document.createElement('span');
    preview.style.background = 'linear-gradient(115deg,' + tokens.base + ' 36%,' + tokens.glow + ' 37% 69%,' + tokens.accent + ' 70%)';
    button.append(preview, name);
    button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'touch') return;
        editions.preview(index);
        refreshEdition();
    });
    button.addEventListener('click', () => {
        editions.select(index);
        refreshEdition();
    });
    paletteList.append(button);
});
function restoreSelection() {
    editions.preview(editions.current);
    refreshEdition();
}
paletteList.addEventListener('pointerleave', restoreSelection);
explorer.addEventListener('close', restoreSelection);
refreshEdition();
const themeButton = document.querySelector('.themes');
let holdTimer;
let held = false;
let justHovered = false;

function switchTheme() {
    editions.random();
    refreshEdition();
}

function openExplorer() {
    setMenuOpen(false);
    explorer.showModal();
    paletteList.children[editions.current].focus({preventScroll:true});
}

function cancelHold() {
    clearTimeout(holdTimer);
}

themeButton.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || event.buttons || explorer.open) return;
    switchTheme();
    justHovered = true;
});
themeButton.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    held = false;
    if (event.pointerType !== 'mouse') justHovered = false;
    cancelHold();
    holdTimer = setTimeout(() => {
        held = true;
        openExplorer();
    }, 550);
});
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
    themeButton.addEventListener(type, cancelHold);
}
window.addEventListener('blur', cancelHold);
themeButton.addEventListener('contextmenu', event => event.preventDefault());
themeButton.addEventListener('click', event => {
    // A long press or mouse entry has already handled this gesture.
    if (!explorer.open && (event.detail === 0 || (!held && !justHovered))) switchTheme();
    held = false;
    justHovered = false;
});
themeButton.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') {
        event.preventDefault();
        openExplorer();
    }
});
explorer.querySelector('.close').addEventListener('click', () => explorer.close());
explorer.addEventListener('click', event => {
    if (event.clientX < explorer.getBoundingClientRect().left && event.target === explorer) explorer.close();
});
document.querySelector('#random').addEventListener('click', switchTheme);

const scenes = [...document.querySelectorAll('.scene')];
const artwork = ['sphere', 'scope', 'quill'];
for (let i = artwork.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [artwork[i], artwork[j]] = [artwork[j], artwork[i]];
}
try {
    if (localStorage.getItem('pfa.cover') === artwork[0]) artwork.push(artwork.shift());
    localStorage.setItem('pfa.cover', artwork[0]);
} catch { /* Shuffling still works without storage. */ }

function loadArtwork(index) {
    const image = scenes[index];
    if (image.src) return;
    const base = 'images/optimized/' + artwork[index];
    image.sizes = '(max-width:760px) 80vw, 47vw';
    image.srcset = base + '-720.webp 720w, ' + base + '-1254.webp 1254w';
    image.src = base + '-1254.webp';
}
loadArtwork(0);

let sceneIndex = 0;
async function changeScene(delta) {
    sceneIndex = (sceneIndex + delta + scenes.length) % scenes.length;
    loadArtwork(sceneIndex);
    const selected = scenes[sceneIndex];
    if (selected.decode) {
        try { await selected.decode(); } catch { return; }
    }
    if (selected !== scenes[sceneIndex]) return;
    scenes.forEach(scene => {
        scene.classList.toggle('active', scene === selected);
        scene.setAttribute('aria-hidden', scene !== selected);
    });
    document.querySelector('#count').textContent = '0' + (sceneIndex + 1);
    document.querySelector('.track').style.setProperty('--progress', (sceneIndex + 1) / scenes.length * 100 + '%');
}
const viewer = document.querySelector('#viewer');
const photo = viewer.querySelector('img');
const photos = [...document.querySelectorAll('.gallery img')];
let photoIndex = 0;
function showPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    const source = photos[photoIndex];
    photo.alt = source.alt;
    photo.src = source.src;
    viewer.querySelector('span').textContent = (photoIndex + 1) + ' / ' + photos.length + '   ' + source.alt;
    if (!viewer.open) viewer.showModal();
    if (!reducedMotion.matches) photo.animate([{opacity:.2,transform:'scale(.98)'},{opacity:1,transform:'none'}],350);
}
photos.forEach((image, index) => image.parentNode.addEventListener('click', () => showPhoto(index)));
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
});
function bindSlides(container, move) {
    container.querySelectorAll('.controls button').forEach((button, i) => {
        button.addEventListener('click', () => move(i ? 1 : -1));
    });
    let start;
    container.addEventListener('touchstart', event => { start = event.touches[0]; }, {passive:true});
    container.addEventListener('touchend', event => {
        if (!start || event.touches.length) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - start.clientX;
        if (Math.abs(dx) > Math.max(55, Math.abs(end.clientY - start.clientY) * 1.5)) move(dx < 0 ? 1 : -1);
        start = null;
    });
}
bindSlides(document.querySelector('#home'), changeScene);
bindSlides(viewer, delta => showPhoto(photoIndex + delta));
