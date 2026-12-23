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
    window.addEventListener('load', resolveExperienceLink);
    window.addEventListener('hashchange', resolveExperienceLink);
}

function experienceId(job) {
    return job.id || 'experience-' + job.company.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
}

function experienceHash(job) {
    const id = experienceId(job);
    return id === 'experience-smoor' ? '#experience' : '#' + id;
}

function resolveExperienceLink() {
    const id = location.hash.slice(1);
    if (!id.startsWith('experience-')) return;
    const job = portfolioData.experience.find(job => job.legacyId === id || experienceId(job) === id);
    if (!job) return;

    if (job.legacyId === id) history.replaceState(history.state, '', experienceHash(job));
    const role = document.getElementById(experienceId(job));
    role.open = true;
    requestAnimationFrame(() => role.scrollIntoView());
}

function populatePersonalInfo() {
    const info = portfolioData.personalInfo;
    document.title = `${info.name} — Marketing & Branding`;
    document.querySelector('#nav-name').textContent = info.name;
    document.querySelector('#footer-name').textContent = info.name;
    document.querySelector('#hero-summary').textContent = info.summary;
    const nameLines = document.querySelectorAll('h1 b, h1 em');
    const [first, ...last] = info.name.split(' ');
    nameLines[0].textContent = first;
    nameLines[1].textContent = last.join(' ') + '.';
    document.querySelector('h1').setAttribute('aria-label', info.name);
    for (const link of document.querySelectorAll('#hero-linkedin, #footer-linkedin')) {
        link.href = `https://www.linkedin.com/in/${info.linkedin}`;
    }
    const email = document.querySelector('#footer-email');
    email.textContent = info.email;
    email.href = `mailto:${info.email}`;
}

function populateHeroSection() {
    const reports = portfolioData.heroStats;
    const stack = document.querySelector('#card-stack');
    stack.innerHTML = reports.map((stat, index) => {
        const role = portfolioData.experience.find(job => job.company === stat.company);
        return `
            <article class="report" aria-label="${stat.company || stat.label}">
                <div class="report-head"><span>Selected work</span><span>${String(index + 1).padStart(2, '0')} / ${String(reports.length).padStart(2, '0')}</span></div>
                <div class="report-cover${stat.inset ? '' : ' report-single'}${stat.width < stat.height ? ' report-portrait' : ''}">
                    <div class="report-photos">
                        ${stat.image ? `<img class="cover-photo" width="${stat.width}" height="${stat.height}" src="${stat.image}" alt="${stat.alt || ''}" draggable="false">` : ''}
                        ${stat.inset ? `<img class="cover-print" width="960" height="1280" src="${stat.inset}" alt="Portrait in a SMOOR photo frame" draggable="false">` : ''}
                    </div>
                    <div class="report-result"><strong>${stat.number}</strong><span>${stat.label}</span></div>
                </div>
                <div class="report-foot">
                    <div><small>${stat.discipline || ''}</small><h2>${stat.company || stat.label}</h2></div>
                    <a href="${role ? experienceHash(role) : '#experience'}" data-role="${role ? experienceId(role) : 'experience'}" aria-label="Read experience for ${stat.company || stat.label}"><span class="arrow-icon" aria-hidden="true"></span></a>
                </div>
            </article>`;
    }).join('');
    stack.querySelectorAll('.report-foot a').forEach(link => {
        link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const role = document.getElementById(link.dataset.role);
            if (!(role instanceof HTMLDetailsElement)) return;
            role.open = true;
            if (link.hash !== '#' + role.id) {
                event.preventDefault();
                if (location.hash !== link.hash) history.pushState(null, '', link.hash);
                role.scrollIntoView();
            }
        });
    });

}

// Populate about section
function populateAboutSection() {
    const { about } = portfolioData;
    const aboutText = document.getElementById('about-text');
    document.getElementById('about-photos').innerHTML = photoGallery(about.photos);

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

function photoGallery(photos, caption) {
    if (!photos?.length) return '';
    const gallery = `<div class="experience-photos">
        ${photos.map(photo => `<figure style="--photo-ratio: ${photo.width / photo.height}">
            <a href="${photo.src}" target="_blank" rel="noopener" aria-label="View photo: ${photo.alt}">
                <img src="${photo.src}" width="${photo.width}" height="${photo.height}" alt="${photo.alt}" loading="lazy" decoding="async">
            </a>
            ${photo.caption ? `<figcaption>${photo.caption}</figcaption>` : ''}
        </figure>`).join('')}
    </div>`;
    return caption ? `<figure class="photo-group">${gallery}<figcaption>${caption}</figcaption></figure>` : gallery;
}

// Populate experience section
function populateExperienceSection() {
    const { experience } = portfolioData;
    const timeline = document.getElementById('experience-timeline');

    timeline.innerHTML = experience.map((job, index) => `
        <details class="timeline-item" id="${experienceId(job)}" ${index === 0 ? 'open' : ''}>
            <summary>
                <span class="duration">${job.duration}</span>
                <div><h3>${job.company}</h3><span class="role">${job.title}</span></div>
                <span class="expand" aria-hidden="true"></span>
            </summary>
            <div class="job-body">
                ${job.workplace || job.skills?.length ? `<div class="job-meta">
                    ${job.workplace ? `<p class="workplace">${job.workplace}</p>` : ''}
                    ${job.skills?.length ? `<div class="skill-tags">${job.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}</div>` : ''}
                </div>` : ''}
                ${job.achievements?.length ? `<ul class="job-achievements">
                    ${job.achievements.map(achievement => `<li>${achievement}</li>`).join('')}
                </ul>` : ''}
                ${photoGallery(job.photos, job.photoCaption)}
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
    document.getElementById('field-photos').innerHTML = photoGallery(portfolioData.fieldPhotos);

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
    'Amazon Ads': 'logos/amazon_ads_logo.png',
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
                        ${cert.linkLabel || 'View credential'}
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

function initializeColorWaves(reduced) {
    const canvas = document.querySelector('.color-waves');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = getComputedStyle(canvas);
    const orange = palette.getPropertyValue('--orange').trim();
    const blue = palette.getPropertyValue('--blue').trim();
    const width = 1000, height = 700; // Drawing space scales to the viewport.
    const pointer = {x: 0.5, y: 0.5, strength: 0};
    const target = {...pointer};
    let frame = 0, last = 0, time = 0;

    function waveColor(x, y, radius, color, opacity) {
        const wash = ctx.createRadialGradient(x, y, 0, x, y, radius);
        wash.addColorStop(0, color);
        wash.addColorStop(1, color + '00');
        ctx.globalAlpha = opacity;
        ctx.fillStyle = wash;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    function ribbon(center, phase, amplitude, color) {
        const path = new Path2D();
        const sway = Math.sin(phase);
        for (let x = -50; x <= width + 50; x += 10) {
            const distance = x / width - pointer.x;
            const bend = Math.exp(-distance * distance * 14) * pointer.strength
                * (pointer.y * height - center) * 0.3;
            const y = center + amplitude * Math.sin(x / 215 + phase)
                + 32 * Math.sin(x / 128 - phase * 0.55) + bend;
            if (x === -50) path.moveTo(x, y);
            else path.lineTo(x, y);
        }

        const ink = ctx.createLinearGradient(0, 0, width, 0);
        ink.addColorStop(0, color + 'cc');
        ink.addColorStop(0.38, color + '55');
        ink.addColorStop(0.75, color + 'ee');
        ink.addColorStop(1, color);
        ctx.strokeStyle = ink;
        ctx.lineJoin = 'round';
        ctx.save();
        // Offset the narrowing strokes so one side catches the light like a folded ribbon.
        for (let layer = 0; layer < 9; layer++) {
            ctx.globalAlpha = 0.026 + layer * 0.003 + 0.008 * sway;
            ctx.lineWidth = 146 - layer * 15;
            ctx.stroke(path);
            ctx.translate(0, -5.5);
        }
        ctx.restore();
    }

    function paint() {
        ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        ctx.clearRect(0, 0, width, height);
        waveColor(780 + 170 * Math.cos(time * 0.24), 170, 345, orange, 0.21);
        waveColor(230, 480 + 110 * Math.sin(time * 0.3), 315, blue, 0.15);
        ribbon(210 + 45 * Math.sin(time * 0.25), time * 0.23 + 1.5, 117, orange);
        ribbon(370, -time * 0.18 - 0.9, 140, blue);
        if (pointer.strength > 0.01) {
            const x = pointer.x * width, y = pointer.y * height;
            const blend = 0.5 + 0.5 * Math.sin(time * 0.65 + pointer.x * Math.PI);
            waveColor(x, y, 155, orange, pointer.strength * blend * 0.26);
            waveColor(x, y, 155, blue, pointer.strength * (1 - blend) * 0.26);
        }
        ctx.globalAlpha = 1;
    }

    function resize() {
        const scale = Math.min(1, 1152 / Math.max(canvas.clientWidth, canvas.clientHeight, 1));
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
        paint();
    }
    function tick(now) {
        if (now - last >= 1000 / 24) {
            const elapsed = last ? Math.min(now - last, 100) / 1000 : 0;
            last = now;
            time += elapsed;
            const follow = 1 - Math.exp(-7 * elapsed);
            for (const key of ['x', 'y', 'strength']) pointer[key] += (target[key] - pointer[key]) * follow;
            paint();
        }
        frame = requestAnimationFrame(tick);
    }
    function sync() {
        cancelAnimationFrame(frame);
        last = 0;
        if (reduced.matches) {
            pointer.strength = target.strength = time = 0;
            paint();
        } else if (!document.hidden) {
            frame = requestAnimationFrame(tick);
        }
    }
    function followPointer(event) {
        if (reduced.matches || !event.isPrimary) return;
        target.x = event.clientX / Math.max(1, canvas.clientWidth);
        target.y = event.clientY / Math.max(1, canvas.clientHeight);
        target.strength = 1;
    }
    document.addEventListener('pointermove', followPointer, {passive: true});
    document.addEventListener('pointerdown', followPointer, {passive: true});
    document.documentElement.addEventListener('pointerleave', () => { target.strength = 0; });
    document.addEventListener('pointerup', event => { if (event.pointerType === 'touch') target.strength = 0; });
    document.addEventListener('pointercancel', () => { target.strength = 0; });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    resize();
    sync();
}

function initializeMotion() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    initializeColorWaves(reduced);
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
