// Populate all sections with data
function populatePortfolio() {
    if (!portfolioData) return;

    populatePersonalInfo();
    populateHeroSection();
    populateAboutSection();
    populateExperienceSection();
    populateEducationSection();
    populateSkillsSection();
    populateCertificatesSection();
    populateAwardsSection();

    // Initialize other functionality after data is loaded
    initializePortfolio();
}

function populatePersonalInfo() {
    const info = portfolioData.personalInfo;
    document.title = `${info.name} — Growth Marketing`;
    document.querySelector('#nav-name').textContent = info.name;
    document.querySelector('#footer-name').textContent = info.name;
    document.querySelector('#location').textContent = [info.title, info.location].filter(Boolean).join(' · ');
    document.querySelector('#hero-summary').textContent = info.summary;
    const nameLines = document.querySelectorAll('h1 b, h1 em');
    const [first, ...last] = info.name.split(' ');
    nameLines[0].textContent = first;
    nameLines[1].textContent = last.join(' ') + '.';
    document.querySelector('h1').setAttribute('aria-label', info.name);
    document.querySelector('.hero-location').lastChild.textContent = ' ' + info.location;
    for (const link of document.querySelectorAll('#hero-linkedin, #footer-linkedin')) {
        link.href = `https://www.linkedin.com/in/${info.linkedin}`;
    }
    const email = document.querySelector('#footer-email');
    email.textContent = info.email + ' ↗';
    email.href = `mailto:${info.email}`;
}

function populateHeroSection() {
    const reports = portfolioData.heroStats;
    const stack = document.querySelector('#card-stack');
    stack.innerHTML = reports.map((stat, index) => {
        const role = portfolioData.experience.findIndex(job => job.company === stat.company);
        return `
            <article class="report" aria-label="${stat.company || stat.label}">
                <div class="report-head"><span>Selected work</span><span>${String(index + 1).padStart(2, '0')} / ${String(reports.length).padStart(2, '0')}</span></div>
                <div class="report-cover">
                    ${stat.image ? `<img class="cover-photo" src="${stat.image}" alt="${stat.alt || ''}" style="object-position:${stat.position || 'center'}" draggable="false" width="1100" height="780">` : ''}
                    ${stat.inset ? `<div class="cover-print"><img src="${stat.inset}" alt="Portrait in a SMOOR photo frame"></div>` : ''}
                    <div class="report-result"><strong>${stat.number}</strong><span>${stat.label}</span></div>
                </div>
                <div class="report-foot">
                    <div><small>${stat.discipline || ''}</small><h2>${stat.company || stat.label}</h2></div>
                    <a href="${role < 0 ? '#experience' : '#' + (portfolioData.experience[role].id || 'experience-' + role)}" aria-label="Read experience for ${stat.company || stat.label}">→</a>
                </div>
            </article>`;
    }).join('');
    stack.querySelectorAll('.report-foot a').forEach(link => {
        link.addEventListener('click', () => {
            const role = document.querySelector(link.hash);
            if (role instanceof HTMLDetailsElement) role.open = true;
        });
    });

}

// Populate about section
function populateAboutSection() {
    const { about } = portfolioData;
    const aboutText = document.getElementById('about-text');

    aboutText.innerHTML = `
        ${about.paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('')}
        <div class="key-highlights">
            ${about.highlights.map(highlight => `
                <div class="highlight">
                    <i class="${highlight.icon}"></i>
                    <span>${highlight.text}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function experiencePhotos(photos) {
    if (!photos?.length) return '';
    return `<div class="experience-photos">
        ${photos.map(photo => `<figure>
            <img src="${photo.src}" alt="${photo.alt}" loading="lazy" decoding="async" style="object-position:${photo.position || 'center'}">
            <figcaption>${photo.caption}</figcaption>
        </figure>`).join('')}
    </div>`;
}

// Populate experience section
function populateExperienceSection() {
    const { experience } = portfolioData;
    const timeline = document.getElementById('experience-timeline');

    timeline.innerHTML = experience.map((job, index) => `
        <details class="timeline-item" id="${job.id || 'experience-' + index}" ${index === 0 ? 'open' : ''}>
            <summary>
                <span class="duration">${job.duration}</span>
                <div><h3>${job.company}</h3><span class="role">${job.title}</span></div>
                <span class="expand" aria-hidden="true"></span>
            </summary>
            <div class="job-body">
                ${job.workplace ? `<p class="workplace">${job.workplace}</p>` : ''}
                ${job.skills?.length ? `<div class="skill-tags">${job.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}</div>` : ''}
                ${job.achievements?.length ? `<ul class="job-achievements">
                    ${job.achievements.map(achievement => `<li>${achievement}</li>`).join('')}
                </ul>` : ''}
                ${experiencePhotos(job.photos)}
            </div>
        </details>
    `).join('');
}

// Populate education section
function populateEducationSection() {
    const { education } = portfolioData;
    const educationGrid = document.getElementById('education-grid');

    educationGrid.innerHTML = education.map(edu => `
        <div class="education-card">
            <div class="education-header">
                <h3>${edu.degree}</h3>
                <span class="institution">${edu.institution}</span>
                <span class="duration">${edu.duration}</span>
            </div>
            <p class="specialization">${edu.specialization}</p>
            <p class="gpa">${edu.gpa}</p>
        </div>
    `).join('');
}

// Populate skills section
function populateSkillsSection() {
    const { skills } = portfolioData;
    const skillsGrid = document.getElementById('skills-grid');

    skillsGrid.innerHTML = skills.map(category => `
        <div class="skill-category">
            <h3>${category.category}</h3>
            <div class="skill-tags">
                ${category.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        </div>
    `).join('');
}

// Helper function to get logo for certificate providers
const logoMap = {
    'Google': 'logos/google_logo.jpeg',
    'Google Skillshop': 'logos/google_logo.jpeg',
    'HubSpot': 'logos/hubspot_logo.jpeg',
    'Alliance Française Madras': 'logos/french_logo.jpeg'
};

// Populate certificates section
function populateCertificatesSection() {
    const { certificates } = portfolioData;
    const certificatesGrid = document.getElementById('certificates-grid');

    if (!certificates || certificates.length === 0) {
        console.error('No certificates data found');
        return;
    }

    certificatesGrid.innerHTML = certificates.map((cert, index) => {
        let actionButtons = '';

        // Add action buttons based on certificate type
        if (cert.link) {
            // External link certificate
            actionButtons = `
                <div class="certificate-actions">
                    <a href="${cert.link}" target="_blank" rel="noopener" class="certificate-btn certificate-btn-primary">
                        View credential ↗
                    </a>
                </div>
            `;
        } else if (cert.pdfFile) {
            // PDF certificate with preview
            actionButtons = `
                <div class="certificate-actions">
                    <button type="button" data-preview="${index}" class="certificate-btn certificate-btn-primary">
                        Preview PDF
                    </button>
                    <a href="${cert.pdfFile}" download class="certificate-btn certificate-btn-secondary">
                        Download ↓
                    </a>
                </div>
            `;
        } else {
            actionButtons = ``;
        }
        return `
            <div class="certificate-card">
                <div class="certificate-icon">
                    ${cert.logo || logoMap[cert.provider] ?
                `<img src="${cert.logo || logoMap[cert.provider]}" alt="${cert.provider} logo" class="certificate-logo">` :
                `<span aria-hidden="true">✓</span>`
            }
                </div>
                <div class="certificate-content">
                    <h3>${cert.title}</h3>
                    <p class="certificate-provider">${cert.provider}</p>
                    <p class="certificate-description">${cert.description}</p>
                    <span class="certificate-year">${cert.year}</span>
                    ${actionButtons}
                </div>
            </div>
        `;
    }).join('');
}

function initializePdfModal() {
    const modal = document.querySelector('#pdf-modal');
    const frame = document.querySelector('#pdf-iframe');
    document.querySelectorAll('[data-preview]').forEach(button => {
        button.addEventListener('click', () => {
            const cert = portfolioData.certificates[Number(button.dataset.preview)];
            document.querySelector('#pdf-modal-title').textContent = cert.title;
            document.querySelector('#pdf-download-link').href = cert.pdfFile;
            frame.src = cert.pdfFile;
            modal.showModal();
        });
    });
    document.querySelector('#pdf-modal-close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', event => {
        if (event.target === modal) {
            const rect = modal.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
        }
    });
    modal.addEventListener('close', () => frame.removeAttribute('src'));
}

// Populate awards section
function populateAwardsSection() {
    const { awards } = portfolioData;
    const awardsGrid = document.getElementById('awards-grid');

    awardsGrid.innerHTML = awards.map(award => `
        <div class="award-card">
            <span class="award-rule" aria-hidden="true"></span>
            <h3>${award.title}</h3>
            <p>${award.description}</p>
        </div>
    `).join('');
}

function initializeNavigation() {
    const toggle = document.querySelector('.menu-toggle');
    const menu = document.querySelector('.nav-links');
    const links = [...menu.querySelectorAll('a')];
    function setOpen(open) {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        menu.classList.toggle('is-open', open);
    }
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') === 'false'));
    document.addEventListener('click', event => {
        if (event.target.closest('a') || !event.target.closest('.navigation')) setOpen(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            toggle.focus();
        }
    });
    const sections = links.map(link => document.querySelector(link.hash));
    function syncLocation() {
        let current = 0;
        sections.forEach((section, index) => {
            if (section.getBoundingClientRect().top <= innerHeight * 0.4) current = index;
        });
        links.forEach((link, index) => {
            if (index === current) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }
    const observer = new IntersectionObserver(syncLocation, {rootMargin: '-39% 0px -60% 0px'});
    sections.forEach(section => observer.observe(section));
}

function initializeShowcase(reduced) {
    const showcase = document.querySelector('.showcase');
    const cards = [...showcase.querySelectorAll('.report')];
    if (!cards.length) {
        showcase.hidden = true;
        return;
    }
    const play = showcase.querySelector('[data-action="play"]');
    const caption = showcase.querySelector('.deck-index');
    const round = 5200;
    let current = 0;
    let timer;
    let visible = false;
    let paused = reduced.matches;

    function schedule() {
        clearTimeout(timer);
        if (!paused && visible && !document.hidden && cards.length > 1) {
            timer = setTimeout(() => show(current + 1), round);
        }
        play.classList.toggle('is-paused', paused);
        play.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    }
    function show(index) {
        const previous = current;
        current = (index + cards.length) % cards.length;
        cards.forEach(card => card.classList.remove('leaving'));
        if (previous !== current) cards[previous].classList.add('leaving');
        cards.forEach((card, i) => {
            const position = (i - current + cards.length) % cards.length;
            card.dataset.position = String(position);
            card.inert = position !== 0;
            card.setAttribute('aria-hidden', String(position !== 0));
        });
        caption.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
        schedule();
    }
    function step(direction) {
        paused = true;
        show(current + direction);
    }
    showcase.querySelector('[data-action="previous"]').addEventListener('click', () => step(-1));
    showcase.querySelector('[data-action="next"]').addEventListener('click', () => step(1));
    play.addEventListener('click', () => { paused = !paused; schedule(); });
    showcase.addEventListener('focusin', event => {
        if (event.target.closest('.report')) { paused = true; schedule(); }
    });
    const stack = showcase.querySelector('.card-stack');
    let startX, startY;
    stack.addEventListener('touchstart', event => {
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
    }, {passive: true});
    stack.addEventListener('touchend', event => {
        const dx = event.changedTouches[0].clientX - startX;
        const dy = event.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
    }, {passive: true});
    reduced.addEventListener('change', () => { paused = reduced.matches; schedule(); });
    document.addEventListener('visibilitychange', schedule);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); },
        {threshold: .25}).observe(showcase);
    caption.setAttribute('aria-live', 'off');
    show(0);
}

function initializeTicker(reduced) {
    const track = document.querySelector('.strip-track');
    const toggle = document.querySelector('.ticker-toggle');
    const labels = ['E-commerce', 'Performance Marketing', 'Quick commerce', 'Category growth',
        ...portfolioData.experience.flatMap(job => job.skills || []), ...portfolioData.skills.flatMap(group => group.skills)];
    const group = document.createElement('ul');
    const seen = new Set();
    for (const label of labels) {
        const key = label.trim().toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        const item = document.createElement('li');
        item.textContent = label;
        group.append(item);
    }
    const repeat = group.cloneNode(true);
    repeat.setAttribute('aria-hidden', 'true');
    track.append(group, repeat);
    function pause(paused) {
        track.style.animationPlayState = paused ? 'paused' : 'running';
        toggle.classList.toggle('is-paused', paused);
        toggle.setAttribute('aria-label', paused ? 'Play skills ticker' : 'Pause skills ticker');
    }
    pause(reduced.matches);
    toggle.addEventListener('click', () => pause(track.style.animationPlayState === 'running'));
    reduced.addEventListener('change', () => pause(reduced.matches));
}

function initializeClickFeedback(reduced) {
    document.addEventListener('click', event => {
        if (reduced.matches || !event.isTrusted || event.button !== 0) return;
        let x = event.clientX;
        let y = event.clientY;
        if (event.detail === 0 && event.target instanceof Element) {
            const box = event.target.getBoundingClientRect();
            x = box.left + box.width / 2;
            y = box.top + box.height / 2;
        }
        const ripple = document.createElement('span');
        ripple.className = 'tap-ripple';
        ripple.setAttribute('aria-hidden', 'true');
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        const surface = document.querySelector('dialog[open]') || document.body;
        surface.append(ripple);
        ripple.animate([
            {transform: 'scale(.35)', opacity: .8},
            {transform: 'scale(1.35)', opacity: 0}
        ], {duration: 330, easing: 'ease-out'}).onfinish = () => ripple.remove();
        if (event.pointerType === 'touch') navigator.vibrate?.(7);
    }, {capture: true});
}

function initializeMotion() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    initializeShowcase(reduced);
    initializeTicker(reduced);
    initializeClickFeedback(reduced);

    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            if (!reduced.matches) {
                entry.target.animate([
                    {opacity: 0.2, transform: 'translateY(36px) scale(.98)'},
                    {opacity: 1, transform: 'translateY(0)'}
                ], {duration: 700, easing: 'cubic-bezier(.22,.75,.2,1)'});
            }
            reveal.unobserve(entry.target);
        }
    }, {threshold: 0.12});
    document.querySelectorAll('.section-title, .timeline-item, .skill-category, .certificate-card, .award-card').forEach(el => reveal.observe(el));
}

function initializePortfolio() {
    initializeNavigation();
    initializePdfModal();
    initializeMotion();
}
document.addEventListener('DOMContentLoaded', populatePortfolio);
