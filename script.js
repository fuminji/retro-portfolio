/**
 * FRUTIGER AERO DESKTOP OS - JAVASCRIPT
 * Windows XP/Vista Style Desktop Interactions
 */

// State
let activeWindow = null;
let highestZ = 200;
const openWindows = new Set();

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initClock();
    initDesktopIcons();
    initWindows();
    initTaskbar();
    initBubbles();
    initFish();
    initMediaPlayer();
    initPopup();
    initSkillsTabs();

    // Open welcome window by default
    openWindow('welcome');

    // Show popup after delay
    setTimeout(() => {
        document.getElementById('mailPopup').classList.remove('hidden');
    }, 2000);
});

/**
 * CLOCK
 */
function initClock() {
    const clock = document.getElementById('trayClock');

    function updateClock() {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const hour12 = hours % 12 || 12;
        clock.textContent = `${hour12}:${minutes} ${ampm}`;
    }

    updateClock();
    setInterval(updateClock, 1000);
}

/**
 * DESKTOP ICONS
 */
function initDesktopIcons() {
    const icons = document.querySelectorAll('.desktop-icon');

    icons.forEach(icon => {
        // Single click - select
        icon.addEventListener('click', (e) => {
            icons.forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');
        });

        // Double click - open window
        icon.addEventListener('dblclick', () => {
            const windowName = icon.dataset.window;
            openWindow(windowName);
        });
    });

    // Click on desktop to deselect
    document.querySelector('.desktop').addEventListener('click', (e) => {
        if (e.target.classList.contains('desktop') ||
            e.target.classList.contains('bg-sky') ||
            e.target.classList.contains('bg-grass')) {
            icons.forEach(i => i.classList.remove('selected'));
        }
    });
}

/**
 * WINDOWS MANAGEMENT
 */
function initWindows() {
    const windows = document.querySelectorAll('.window');

    windows.forEach(win => {
        const titlebar = win.querySelector('.window-titlebar');
        const closeBtn = win.querySelector('.btn-close');
        const minBtn = win.querySelector('.btn-minimize');
        const maxBtn = win.querySelector('.btn-maximize');

        // Dragging
        makeDraggable(win, titlebar);

        // Focus on click
        win.addEventListener('mousedown', () => {
            setActiveWindow(win);
        });

        // Close button
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                closeWindow(win.dataset.window);
            });
        }

        // Minimize button
        if (minBtn) {
            minBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                minimizeWindow(win.dataset.window);
            });
        }

        // Maximize button (toggle size)
        if (maxBtn) {
            maxBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleMaximize(win);
            });
        }
    });
}

function makeDraggable(element, handle) {
    let isDragging = false;
    let startX, startY, startLeft, startTop;

    handle.addEventListener('mousedown', (e) => {
        if (e.target.tagName === 'BUTTON') return;

        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startLeft = element.offsetLeft;
        startTop = element.offsetTop;

        // Remove transform if exists (for centered windows)
        if (element.style.transform.includes('translateX')) {
            const rect = element.getBoundingClientRect();
            element.style.left = rect.left + 'px';
            element.style.top = rect.top + 'px';
            element.style.transform = '';
        }

        setActiveWindow(element);
        document.body.style.cursor = 'move';
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let newLeft = startLeft + dx;
        let newTop = startTop + dy;

        // Keep window in bounds
        const maxLeft = window.innerWidth - 100;
        const maxTop = window.innerHeight - 80;

        newLeft = Math.max(-element.offsetWidth + 100, Math.min(newLeft, maxLeft));
        newTop = Math.max(0, Math.min(newTop, maxTop));

        element.style.left = newLeft + 'px';
        element.style.top = newTop + 'px';
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        document.body.style.cursor = '';
    });
}

function setActiveWindow(win) {
    document.querySelectorAll('.window').forEach(w => {
        w.classList.remove('active');
    });

    win.classList.add('active');
    highestZ++;
    win.style.zIndex = highestZ;
    activeWindow = win;

    // Update taskbar
    updateTaskbar();
}

function openWindow(name) {
    const win = document.getElementById(`window-${name}`);
    if (!win) return;

    win.classList.remove('hidden');
    win.classList.remove('minimized');
    openWindows.add(name);
    setActiveWindow(win);
    updateTaskbar();
}

function closeWindow(name) {
    const win = document.getElementById(`window-${name}`);
    if (!win) return;

    win.classList.add('hidden');
    openWindows.delete(name);
    updateTaskbar();
}

function minimizeWindow(name) {
    const win = document.getElementById(`window-${name}`);
    if (!win) return;

    win.classList.add('minimized');
    updateTaskbar();
}

function toggleMaximize(win) {
    if (win.dataset.maximized === 'true') {
        // Restore
        win.style.width = win.dataset.prevWidth;
        win.style.height = win.dataset.prevHeight || 'auto';
        win.style.top = win.dataset.prevTop;
        win.style.left = win.dataset.prevLeft;
        win.dataset.maximized = 'false';
    } else {
        // Maximize
        win.dataset.prevWidth = win.style.width;
        win.dataset.prevHeight = win.style.height;
        win.dataset.prevTop = win.style.top;
        win.dataset.prevLeft = win.style.left;

        win.style.width = '100%';
        win.style.height = 'calc(100vh - 40px)';
        win.style.top = '0';
        win.style.left = '0';
        win.style.transform = '';
        win.dataset.maximized = 'true';
    }
}

// Global functions for buttons
window.openWindow = openWindow;
window.closeWindow = closeWindow;

/**
 * TASKBAR
 */
function initTaskbar() {
    updateTaskbar();
}

function updateTaskbar() {
    const taskbarItems = document.getElementById('taskbarItems');
    taskbarItems.innerHTML = '';

    const windowTitles = {
        welcome: 'Welcome',
        about: 'About Me',
        projects: 'My Projects',
        skills: 'Skills.exe',
        contact: 'Contact'
    };

    const iconClasses = {
        welcome: 'icon-info-small',
        about: 'icon-user-small',
        projects: 'icon-folder-small',
        skills: 'icon-exe-small',
        contact: 'icon-mail-small'
    };

    openWindows.forEach(name => {
        const win = document.getElementById(`window-${name}`);
        const isMinimized = win.classList.contains('minimized');
        const isActive = win.classList.contains('active') && !isMinimized;

        const item = document.createElement('div');
        item.className = `taskbar-item${isActive ? ' active' : ''}`;
        item.innerHTML = `
            <div class="taskbar-item-icon ${iconClasses[name] || ''}"></div>
            <span>${windowTitles[name] || name}</span>
        `;

        item.addEventListener('click', () => {
            if (isMinimized) {
                win.classList.remove('minimized');
                setActiveWindow(win);
            } else if (isActive) {
                minimizeWindow(name);
            } else {
                setActiveWindow(win);
            }
        });

        taskbarItems.appendChild(item);
    });
}

/**
 * BUBBLES
 */
function initBubbles() {
    const container = document.getElementById('bubbles');
    if (!container) return;

    const bubbleCount = 12;

    function createBubble() {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';

        const size = Math.random() * 50 + 20;
        const startX = Math.random() * 100;
        const duration = Math.random() * 12 + 8;
        const delay = Math.random() * 5;
        const drift = (Math.random() - 0.5) * 100;

        bubble.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${startX}%;
            animation-duration: ${duration}s;
            animation-delay: ${delay}s;
            --drift: ${drift}px;
        `;

        container.appendChild(bubble);

        setTimeout(() => {
            bubble.remove();
            createBubble();
        }, (duration + delay) * 1000);
    }

    for (let i = 0; i < bubbleCount; i++) {
        setTimeout(() => createBubble(), i * 500);
    }
}

/**
 * FISH
 */
function initFish() {
    const container = document.getElementById('fish');
    if (!container) return;

    const fishCount = 4;

    function createFish() {
        const fish = document.createElement('div');
        fish.className = 'fish';
        fish.innerHTML = `
            <div class="fish-body"></div>
            <div class="fish-fin"></div>
        `;

        const startY = Math.random() * 50 + 10;
        const scale = Math.random() * 0.4 + 0.8;
        const duration = Math.random() * 18 + 12;
        const delay = Math.random() * 8;
        const wobble = (Math.random() - 0.5) * 80;

        fish.style.cssText = `
            top: ${startY}%;
            transform: scale(${scale});
            animation-duration: ${duration}s;
            animation-delay: ${delay}s;
            --wobble: ${wobble}px;
        `;

        container.appendChild(fish);

        setTimeout(() => {
            fish.remove();
            createFish();
        }, (duration + delay) * 1000);
    }

    for (let i = 0; i < fishCount; i++) {
        setTimeout(() => createFish(), i * 3000);
    }
}

/**
 * MEDIA PLAYER
 */
function initMediaPlayer() {
    const player = document.getElementById('mediaPlayer');
    const minBtn = player.querySelector('.player-btn-min');
    const closeBtn = player.querySelector('.player-btn-close');
    const playBtn = player.querySelector('.play-btn');
    const titlebar = player.querySelector('.player-titlebar');

    // Make draggable
    makeDraggable(player, titlebar);

    // Minimize
    minBtn.addEventListener('click', () => {
        player.classList.toggle('minimized');
    });

    // Close (hide)
    closeBtn.addEventListener('click', () => {
        player.style.display = 'none';
    });

    // Play/Pause toggle
    let isPlaying = false;
    playBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        playBtn.textContent = isPlaying ? '⏸' : '▶';

        // Toggle visualization animation
        const bars = player.querySelectorAll('.vis-bar');
        bars.forEach(bar => {
            bar.style.animationPlayState = isPlaying ? 'running' : 'paused';
        });
    });

    // Randomize visualization
    setInterval(() => {
        if (!isPlaying) return;
        const bars = player.querySelectorAll('.vis-bar');
        bars.forEach(bar => {
            bar.style.setProperty('--target-height', `${Math.random() * 80 + 20}%`);
        });
    }, 300);
}

/**
 * POPUP DIALOG
 */
function initPopup() {
    const popup = document.getElementById('mailPopup');
    const closeBtn = popup.querySelector('.popup-close');

    closeBtn.addEventListener('click', closePopup);
}

function closePopup() {
    const popup = document.getElementById('mailPopup');
    popup.classList.add('hidden');
}

window.closePopup = closePopup;

/**
 * SKILLS TABS
 */
function initSkillsTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const categories = document.querySelectorAll('.skill-category');

    const categoryMap = {
        0: 'frontend',
        1: 'backend',
        2: 'tools'
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            // Update tabs
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Update content
            categories.forEach(cat => cat.classList.add('hidden'));
            const targetCategory = document.querySelector(`[data-category="${categoryMap[index]}"]`);
            if (targetCategory) {
                targetCategory.classList.remove('hidden');
            }
        });
    });
}

/**
 * CURSOR BUBBLE EFFECT
 */
let lastBubbleTime = 0;

document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastBubbleTime < 150) return;
    if (Math.random() > 0.2) return;
    lastBubbleTime = now;

    const bubble = document.createElement('div');
    const size = Math.random() * 12 + 6;

    bubble.style.cssText = `
        position: fixed;
        width: ${size}px;
        height: ${size}px;
        left: ${e.clientX}px;
        top: ${e.clientY}px;
        pointer-events: none;
        z-index: 9999;
        border-radius: 50%;
        background: radial-gradient(ellipse at 30% 30%,
            rgba(255, 255, 255, 0.9) 0%,
            rgba(150, 200, 255, 0.5) 50%,
            transparent 100%
        );
        animation: cursorBubbleFloat 1.5s ease-out forwards;
    `;

    document.body.appendChild(bubble);
    setTimeout(() => bubble.remove(), 1500);
});

// Add animation
const style = document.createElement('style');
style.textContent = `
    @keyframes cursorBubbleFloat {
        0% {
            opacity: 0.8;
            transform: translate(-50%, -50%) scale(1);
        }
        100% {
            opacity: 0;
            transform: translate(-50%, -150px) scale(0.3);
        }
    }
`;
document.head.appendChild(style);

/**
 * START MENU (basic toggle - could be expanded)
 */
document.querySelector('.start-button').addEventListener('click', () => {
    // Could add a start menu here
    alert('Start Menu coming soon! 🪟');
});
