(() => {
    'use strict';

    const CONTACT_EMAIL = 'kiyokumo.ltd@outlook.com';
    const byId = (id) => document.getElementById(id);

    const appDock = byId('appDock');
    const previewMiniIcon = byId('previewMiniIcon');
    const previewTitle = byId('previewTitle');
    const previewVersion = byId('previewVersion');
    const previewPlatforms = byId('previewPlatforms');
    const previewDesc = byId('previewDesc');
    const viewProjectBtn = byId('viewProjectBtn');

    const projectModal = byId('projectModal');
    const closeModalBtn = byId('closeModalBtn');
    const modalIcon = byId('modalIcon');
    const modalTitle = byId('modalTitle');
    const modalTagline = byId('modalTagline');
    const modalLongDesc = byId('modalLongDesc');
    const modalHighlights = byId('modalHighlights');
    const modalStatus = byId('modalStatus');
    const modalActionBtn = byId('modalActionBtn');

    const contactPopover = byId('contactPopover');
    const toggleContactBtn = byId('toggleContactBtn');
    const closePopoverBtn = byId('closePopoverBtn');
    const copyEmailBtn = byId('copyEmailBtn');

    let apps = [];
    let activeApp = null;
    let toastTimeout = null;
    let pointerDown = false;
    let pointerMoved = false;
    let startX = 0;
    let startScrollLeft = 0;
    let suppressNextClick = false;

    function makeIcon(imagePath, appName, classes = '') {
        const image = document.createElement('img');
        image.src = imagePath;
        image.alt = `${appName} app icon`;
        image.draggable = false;
        image.className = classes;
        image.addEventListener('error', () => {
            image.alt = `${appName} icon unavailable`;
            image.classList.add('opacity-30');
        }, { once: true });
        return image;
    }

    function createAppIcon(app, extraClasses = '') {
        const shell = document.createElement('div');
        shell.className = `relative squircle bg-gradient-to-br ${app.gradient} flex items-center justify-center overflow-hidden ${extraClasses}`;
        const gloss = document.createElement('div');
        gloss.className = 'absolute inset-0 squircle bg-gradient-to-b from-white/35 via-transparent to-black/15 pointer-events-none';
        shell.append(gloss, makeIcon(app.image, app.name, 'app-icon-image relative z-10 drop-shadow-sm'));
        return shell;
    }

    function renderDock() {
        appDock.replaceChildren();
        apps.forEach((app) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.dataset.appId = app.id;
            item.setAttribute('aria-label', `Select ${app.name}`);
            item.className = 'group flex flex-col items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 rounded-2xl';

            const icon = createAppIcon(app, 'app-icon-card w-[4.5rem] h-[4.5rem] sm:w-[5.25rem] sm:h-[5.25rem] shadow-squircle group-hover:shadow-squircle-hover');
            icon.dataset.iconCard = 'true';

            const name = document.createElement('span');
            name.dataset.appName = 'true';
            name.className = 'text-xs font-medium tracking-tight transition-colors text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200';
            name.textContent = app.name;

            const dot = document.createElement('span');
            dot.dataset.appDot = 'true';
            dot.className = 'w-1 h-1 rounded-full opacity-0 transition-opacity';

            item.append(icon, name, dot);
            item.addEventListener('click', (event) => {
                if (suppressNextClick) {
                    event.preventDefault();
                    event.stopPropagation();
                    return;
                }
                selectApp(app);
            });
            item.addEventListener('mouseenter', () => {
                if (window.innerWidth >= 768 && !pointerMoved) selectApp(app);
            });
            appDock.appendChild(item);
        });
        updateDockSelection();
    }

    function updateDockSelection() {
        appDock.querySelectorAll('[data-app-id]').forEach((item) => {
            const selected = activeApp && item.dataset.appId === activeApp.id;
            const icon = item.querySelector('[data-icon-card]');
            const name = item.querySelector('[data-app-name]');
            const dot = item.querySelector('[data-app-dot]');

            icon.classList.toggle('active-app', Boolean(selected));
            icon.classList.toggle('ring-2', Boolean(selected));
            icon.classList.toggle('ring-slate-900/20', Boolean(selected));
            icon.classList.toggle('dark:ring-white/35', Boolean(selected));
            icon.classList.toggle('ring-offset-4', Boolean(selected));
            icon.classList.toggle('ring-offset-[#F6F7F9]', Boolean(selected));
            icon.classList.toggle('dark:ring-offset-[#0B0C0E]', Boolean(selected));
            name.classList.toggle('text-slate-950', Boolean(selected));
            name.classList.toggle('dark:text-white', Boolean(selected));
            name.classList.toggle('font-semibold', Boolean(selected));
            name.classList.toggle('text-slate-500', !selected);
            name.classList.toggle('dark:text-slate-400', !selected);
            dot.classList.toggle('bg-slate-800', Boolean(selected));
            dot.classList.toggle('dark:bg-white', Boolean(selected));
            dot.classList.toggle('opacity-100', Boolean(selected));
            dot.classList.toggle('opacity-0', !selected);
            item.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
    }

    function renderPreviewIcon(target, app, sizeClasses) {
        target.className = `${sizeClasses} shrink-0 squircle bg-gradient-to-br ${app.gradient} shadow-md flex items-center justify-center relative overflow-hidden`;
        target.replaceChildren();
        const gloss = document.createElement('div');
        gloss.className = 'absolute inset-0 bg-gradient-to-b from-white/30 to-transparent pointer-events-none';
        target.append(gloss, makeIcon(app.image, app.name, 'w-9 h-9 object-contain relative z-10'));
    }

    function selectApp(app) {
        if (!app || (activeApp && activeApp.id === app.id)) return;
        activeApp = app;
        updateDockSelection();
        renderPreviewIcon(previewMiniIcon, app, 'w-14 h-14');
        previewTitle.textContent = app.name;
        previewVersion.textContent = app.version || '';
        previewDesc.textContent = app.description || '';
        previewPlatforms.replaceChildren();
        (app.platforms || []).forEach((platform) => {
            const pill = document.createElement('span');
            pill.className = 'text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/[0.07] text-slate-600 dark:text-slate-300';
            pill.textContent = platform;
            previewPlatforms.appendChild(pill);
        });
    }

    function openProjectModal(app) {
        if (!app) return;
        renderPreviewIcon(modalIcon, app, 'w-12 h-12');
        modalTitle.textContent = app.name;
        modalTagline.textContent = app.tagline || '';
        modalLongDesc.textContent = app.longDescription || app.description || '';
        modalStatus.textContent = app.status || 'In development';
        modalHighlights.replaceChildren();
        (app.highlights || []).forEach((highlight) => {
            const li = document.createElement('li');
            li.className = 'flex items-start gap-2';
            const bullet = document.createElement('span');
            bullet.className = 'mt-1.5 w-1 h-1 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0';
            const text = document.createElement('span');
            text.textContent = highlight;
            li.append(bullet, text);
            modalHighlights.appendChild(li);
        });
        projectModal.classList.remove('hidden');
        projectModal.classList.add('flex');
        closeModalBtn.focus();
    }

    function closeProjectModal() {
        projectModal.classList.add('hidden');
        projectModal.classList.remove('flex');
    }

    function showToast(message) {
        const toast = byId('toast');
        byId('toastMessage').textContent = message;
        toast.classList.remove('opacity-0', 'translate-y-2');
        toast.classList.add('opacity-100', 'translate-y-0');
        window.clearTimeout(toastTimeout);
        toastTimeout = window.setTimeout(() => {
            toast.classList.add('opacity-0', 'translate-y-2');
            toast.classList.remove('opacity-100', 'translate-y-0');
        }, 2400);
    }

    async function copyContactEmail() {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(CONTACT_EMAIL);
            } else {
                const temporaryInput = document.createElement('textarea');
                temporaryInput.value = CONTACT_EMAIL;
                temporaryInput.setAttribute('readonly', '');
                temporaryInput.style.position = 'fixed';
                temporaryInput.style.opacity = '0';
                document.body.appendChild(temporaryInput);
                temporaryInput.select();
                const copied = document.execCommand('copy');
                temporaryInput.remove();
                if (!copied) throw new Error('Clipboard copy was unavailable');
            }
            showToast(`Copied ${CONTACT_EMAIL}`);
        } catch (error) {
            showToast(CONTACT_EMAIL);
        }
    }

    function setContactOpen(open) {
        contactPopover.classList.toggle('hidden', !open);
        toggleContactBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    async function loadApps() {
        try {
            const response = await fetch('data/apps.json', { cache: 'no-cache' });
            if (!response.ok) throw new Error(`Could not load app data (${response.status})`);
            const loadedApps = await response.json();
            if (!Array.isArray(loadedApps) || loadedApps.length === 0) {
                throw new Error('The app manifest is empty or invalid.');
            }
            apps = loadedApps.filter((app) => app && app.id && app.name && app.image && app.gradient);
            if (apps.length === 0) throw new Error('No valid app entries were found in data/apps.json.');
            activeApp = null;
            renderDock();
            selectApp(apps[0]);
        } catch (error) {
            console.error(error);
            appDock.replaceChildren();
            const message = document.createElement('p');
            message.className = 'px-2 py-4 text-sm text-slate-500 dark:text-slate-400';
            message.textContent = 'App data could not be loaded. Run this site through a local web server and check data/apps.json.';
            appDock.appendChild(message);
            previewTitle.textContent = 'Apps unavailable';
            previewDesc.textContent = 'Check the app manifest and refresh the page.';
            viewProjectBtn.disabled = true;
            viewProjectBtn.classList.add('opacity-50', 'cursor-not-allowed');
        }
    }

    // App details and modal actions.
    viewProjectBtn.addEventListener('click', () => openProjectModal(activeApp));
    closeModalBtn.addEventListener('click', closeProjectModal);
    projectModal.addEventListener('click', (event) => {
        if (event.target === projectModal) closeProjectModal();
    });
    modalActionBtn.addEventListener('click', () => {
        const subject = activeApp ? `Inquiry about ${activeApp.name}` : 'Kiyo Kumo enquiry';
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
    });

    // Contact button reveals the email address; the address itself opens the mail app.
    toggleContactBtn.addEventListener('click', () => {
        setContactOpen(contactPopover.classList.contains('hidden'));
    });
    closePopoverBtn.addEventListener('click', () => setContactOpen(false));
    copyEmailBtn.addEventListener('click', copyContactEmail);

    // Escape closes any open overlays.
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            setContactOpen(false);
            closeProjectModal();
        }
    });

    // Smooth horizontal mouse dragging and vertical-wheel scrolling for the app dock.
    appDock.addEventListener('pointerdown', (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        pointerDown = true;
        pointerMoved = false;
        startX = event.clientX;
        startScrollLeft = appDock.scrollLeft;
    });
    appDock.addEventListener('pointermove', (event) => {
        if (!pointerDown) return;
        const distance = event.clientX - startX;
        if (Math.abs(distance) > 5) pointerMoved = true;
        if (pointerMoved) {
            event.preventDefault();
            appDock.scrollLeft = startScrollLeft - distance * 1.4;
        }
    });
    const endPointerDrag = () => {
        if (pointerMoved) {
            suppressNextClick = true;
            window.setTimeout(() => { suppressNextClick = false; }, 80);
        }
        pointerDown = false;
        window.setTimeout(() => { pointerMoved = false; }, 80);
    };
    appDock.addEventListener('pointerup', endPointerDrag);
    appDock.addEventListener('pointercancel', endPointerDrag);
    appDock.addEventListener('pointerleave', endPointerDrag);
    appDock.addEventListener('wheel', (event) => {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
            event.preventDefault();
            appDock.scrollLeft += event.deltaY;
        }
    }, { passive: false });

    // Light / dark mode follows the system preference on first load.
    const themeToggle = byId('themeToggle');
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
    }
    themeToggle.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
    });

    loadApps();
})();
