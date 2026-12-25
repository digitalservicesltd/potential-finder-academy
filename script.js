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
    const message = `Hello Potential Finder Academy, I would like to enquire about Class ${grade} and ${subject}. Please share current subject availability, fees and batch timings.`;
    enquiryLink.href = `https://wa.me/918894868857?text=${encodeURIComponent(message)}`;
}

if (classSelect && subjectSelect && enquiryLink) {
    classSelect.addEventListener('change', () => {
        const grade = Number(classSelect.value);
        const availableSubjects = subjectsForClass(grade);
        subjectSelect.replaceChildren();

        const options = availableSubjects.length
            ? [...availableSubjects, 'Please advise which subjects are available']
            : ['Please advise which subjects are available'];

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
