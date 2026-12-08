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
    for (const link of document.querySelectorAll('#hero-linkedin, #footer-linkedin')) {
        link.href = `https://www.linkedin.com/in/${info.linkedin}`;
    }
    const email = document.querySelector('#footer-email');
    email.textContent = info.email + ' ↗';
    email.href = `mailto:${info.email}`;
}

function populateHeroSection() {
    document.querySelector('#hero-stats').innerHTML = portfolioData.heroStats.map(stat => `
        <div class="stat">
            <strong>${stat.number}</strong>
            <span>${stat.label}</span>
            ${stat.company ? `<small>${stat.company}</small>` : ''}
        </div>`).join('');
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

// Populate experience section
function populateExperienceSection() {
    const { experience } = portfolioData;
    const timeline = document.getElementById('experience-timeline');

    timeline.innerHTML = experience.map((job, index) => `
        <details class="timeline-item" id="experience-${index}" ${index === 0 ? 'open' : ''}>
            <summary>
                <span class="duration">${job.duration}</span>
                <div><h3>${job.company}</h3><span class="role">${job.title}</span></div>
                <span class="expand" aria-hidden="true"></span>
            </summary>
            <ul class="job-achievements">
                ${job.achievements.map(achievement => `<li>${achievement}</li>`).join('')}
            </ul>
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
                `<span aria-hidden="true">✳</span>`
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
            <span class="award-star" aria-hidden="true">✳</span>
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

function initializeMotion() {
    const figure = document.querySelector('.growth-figure');
    const toggle = figure.querySelector('.motion-toggle');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reduced.matches;
    let onscreen = true;
    function syncMotion() {
        figure.classList.toggle('paused', paused || !onscreen || document.hidden);
        toggle.classList.toggle('is-paused', paused);
        const label = paused ? 'Play sculpture animation' : 'Pause sculpture animation';
        toggle.setAttribute('aria-label', label);
        toggle.title = label;
    }
    toggle.addEventListener('click', () => { paused = !paused; syncMotion(); });
    reduced.addEventListener('change', () => { paused = reduced.matches; syncMotion(); });
    document.addEventListener('visibilitychange', syncMotion);
    syncMotion();
    new IntersectionObserver(([entry]) => {
        onscreen = entry.isIntersecting;
        syncMotion();
    }).observe(figure);

    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            if (!reduced.matches) {
                entry.target.animate([
                    {opacity: 0.2, transform: 'translateY(15px)'},
                    {opacity: 1, transform: 'translateY(0)'}
                ], {duration: 540, easing: 'cubic-bezier(.22,.75,.2,1)'});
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
