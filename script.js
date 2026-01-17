/**
 * ★彡 Y2K Portfolio - Interactive Scripts 彡★
 * Bringing back the early 2000s vibes!
 */

// ═══════════════════════════════════════════════════════════════════
// DRAGGABLE WINDOWS
// ═══════════════════════════════════════════════════════════════════

class DraggableWindow {
    constructor(element) {
        this.window = element;
        this.header = element.querySelector('.window-header');
        this.isDragging = false;
        this.currentX = 0;
        this.currentY = 0;
        this.initialX = 0;
        this.initialY = 0;
        this.xOffset = parseInt(element.style.left) || 0;
        this.yOffset = parseInt(element.style.top) || 0;

        this.init();
    }

    init() {
        this.header.addEventListener('mousedown', (e) => this.dragStart(e));
        document.addEventListener('mousemove', (e) => this.drag(e));
        document.addEventListener('mouseup', () => this.dragEnd());

        // Touch support for mobile
        this.header.addEventListener('touchstart', (e) => this.dragStart(e));
        document.addEventListener('touchmove', (e) => this.drag(e));
        document.addEventListener('touchend', () => this.dragEnd());

        // Bring window to front on click
        this.window.addEventListener('mousedown', () => this.bringToFront());
    }

    dragStart(e) {
        if (e.target.classList.contains('win-btn')) return;

        if (e.type === 'touchstart') {
            this.initialX = e.touches[0].clientX - this.xOffset;
            this.initialY = e.touches[0].clientY - this.yOffset;
        } else {
            this.initialX = e.clientX - this.xOffset;
            this.initialY = e.clientY - this.yOffset;
        }

        if (e.target === this.header || this.header.contains(e.target)) {
            this.isDragging = true;
            this.bringToFront();
        }
    }

    drag(e) {
        if (this.isDragging) {
            e.preventDefault();

            if (e.type === 'touchmove') {
                this.currentX = e.touches[0].clientX - this.initialX;
                this.currentY = e.touches[0].clientY - this.initialY;
            } else {
                this.currentX = e.clientX - this.initialX;
                this.currentY = e.clientY - this.initialY;
            }

            this.xOffset = this.currentX;
            this.yOffset = this.currentY;

            // Keep window within viewport
            const maxX = window.innerWidth - this.window.offsetWidth;
            const maxY = window.innerHeight - this.window.offsetHeight - 40; // Account for taskbar

            this.xOffset = Math.max(0, Math.min(this.xOffset, maxX));
            this.yOffset = Math.max(30, Math.min(this.yOffset, maxY)); // Account for marquee

            this.window.style.left = this.xOffset + 'px';
            this.window.style.top = this.yOffset + 'px';
        }
    }

    dragEnd() {
        this.isDragging = false;
    }

    bringToFront() {
        const windows = document.querySelectorAll('.window');
        let maxZ = 0;
        windows.forEach(win => {
            const z = parseInt(win.style.zIndex) || 0;
            if (z > maxZ) maxZ = z;
        });
        this.window.style.zIndex = maxZ + 1;
    }
}

// ═══════════════════════════════════════════════════════════════════
// WINDOW CONTROLS
// ═══════════════════════════════════════════════════════════════════

function initWindowControls() {
    document.querySelectorAll('.window').forEach(win => {
        const closeBtn = win.querySelector('.win-btn.close');
        const minimizeBtn = win.querySelector('.win-btn.minimize');
        const maximizeBtn = win.querySelector('.win-btn.maximize');

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                win.style.display = 'none';
                playSound('close');
            });
        }

        if (minimizeBtn) {
            minimizeBtn.addEventListener('click', () => {
                win.style.display = 'none';
                playSound('minimize');
            });
        }

        if (maximizeBtn) {
            maximizeBtn.addEventListener('click', () => {
                if (win.dataset.maximized === 'true') {
                    // Restore
                    win.style.width = win.dataset.origWidth;
                    win.style.height = win.dataset.origHeight;
                    win.style.top = win.dataset.origTop;
                    win.style.left = win.dataset.origLeft;
                    win.dataset.maximized = 'false';
                } else {
                    // Maximize
                    win.dataset.origWidth = win.style.width || win.offsetWidth + 'px';
                    win.dataset.origHeight = win.style.height || win.offsetHeight + 'px';
                    win.dataset.origTop = win.style.top;
                    win.dataset.origLeft = win.style.left;

                    win.style.width = 'calc(100vw - 40px)';
                    win.style.height = 'calc(100vh - 100px)';
                    win.style.top = '30px';
                    win.style.left = '20px';
                    win.dataset.maximized = 'true';
                }
            });
        }
    });
}

// ═══════════════════════════════════════════════════════════════════
// DESKTOP ICONS
// ═══════════════════════════════════════════════════════════════════

function initDesktopIcons() {
    document.querySelectorAll('.desktop-icon').forEach(icon => {
        icon.addEventListener('dblclick', () => {
            const windowId = 'window-' + icon.dataset.window;
            const targetWindow = document.getElementById(windowId);

            if (targetWindow) {
                targetWindow.style.display = 'block';
                playSound('open');

                // Bring to front
                const windows = document.querySelectorAll('.window');
                let maxZ = 0;
                windows.forEach(win => {
                    const z = parseInt(win.style.zIndex) || 0;
                    if (z > maxZ) maxZ = z;
                });
                targetWindow.style.zIndex = maxZ + 1;
            }
        });

        // Single click selection
        icon.addEventListener('click', () => {
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');
        });
    });
}

// ═══════════════════════════════════════════════════════════════════
// CURSOR TRAIL EFFECT
// ═══════════════════════════════════════════════════════════════════

function initCursorTrail() {
    const trailContainer = document.getElementById('cursor-trail');
    const symbols = ['✨', '⭐', '💫', '✦', '★', '♥', '💖'];
    let lastTime = 0;
    const throttleMs = 50;

    document.addEventListener('mousemove', (e) => {
        const now = Date.now();
        if (now - lastTime < throttleMs) return;
        lastTime = now;

        const star = document.createElement('div');
        star.className = 'trail-star';
        star.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        star.style.left = e.pageX + 'px';
        star.style.top = e.pageY + 'px';
        star.style.color = `hsl(${Math.random() * 360}, 100%, 70%)`;

        trailContainer.appendChild(star);

        setTimeout(() => {
            star.remove();
        }, 1000);
    });
}

// ═══════════════════════════════════════════════════════════════════
// CLOCK
// ═══════════════════════════════════════════════════════════════════

function initClock() {
    const clockElement = document.getElementById('clock');

    function updateClock() {
        const now = new Date();
        let hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        clockElement.textContent = `${hours}:${minutes} ${ampm}`;
    }

    updateClock();
    setInterval(updateClock, 1000);
}

// ═══════════════════════════════════════════════════════════════════
// VISITOR COUNTER ANIMATION
// ═══════════════════════════════════════════════════════════════════

function initVisitorCounter() {
    // Simulate visitor count (in real app, this would come from a server)
    let count = parseInt(localStorage.getItem('visitorCount')) || 847;
    count++;
    localStorage.setItem('visitorCount', count);

    const countStr = count.toString().padStart(6, '0');
    const digits = document.querySelectorAll('.counter-digits .digit');

    digits.forEach((digit, index) => {
        setTimeout(() => {
            digit.textContent = countStr[index];
            digit.style.animation = 'none';
            digit.offsetHeight; // Trigger reflow
            digit.style.animation = 'digit-flip 0.3s ease-out';
        }, index * 100);
    });

    // Update the marquee visitor count too
    const marqueeCount = document.getElementById('visitor-count');
    if (marqueeCount) {
        marqueeCount.textContent = countStr;
    }
}

// ═══════════════════════════════════════════════════════════════════
// SOUND EFFECTS (Visual feedback since we can't play actual sounds)
// ═══════════════════════════════════════════════════════════════════

function playSound(type) {
    // In a real implementation, you'd play actual sounds
    // For now, we'll add a visual flash effect
    const flash = document.createElement('div');
    flash.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.1);
        pointer-events: none;
        z-index: 99999;
        animation: flash-out 0.1s ease-out forwards;
    `;

    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 100);
}

// Add flash animation
const style = document.createElement('style');
style.textContent = `
    @keyframes flash-out {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    @keyframes digit-flip {
        0% { transform: rotateX(90deg); }
        100% { transform: rotateX(0deg); }
    }
    .desktop-icon.selected {
        background: rgba(0, 0, 255, 0.4) !important;
        outline: 1px dotted white !important;
    }
`;
document.head.appendChild(style);

// ═══════════════════════════════════════════════════════════════════
// MUSIC PLAYER SIMULATION
// ═══════════════════════════════════════════════════════════════════

function initMusicPlayer() {
    const playBtn = document.querySelector('.play-btn');
    const bars = document.querySelectorAll('.music-visualizer .bar');
    let isPlaying = true;

    if (playBtn) {
        playBtn.addEventListener('click', () => {
            isPlaying = !isPlaying;
            playBtn.textContent = isPlaying ? '⏸' : '▶';

            bars.forEach(bar => {
                bar.style.animationPlayState = isPlaying ? 'running' : 'paused';
            });
        });
    }

    // Playlist item selection
    document.querySelectorAll('.playlist-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.playlist-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            const songTitle = document.querySelector('.song-title');
            if (songTitle) {
                songTitle.textContent = '♫ ' + item.textContent.substring(4) + ' ♫';
            }
        });
    });
}

// ═══════════════════════════════════════════════════════════════════
// GUESTBOOK FORM
// ═══════════════════════════════════════════════════════════════════

function initGuestbook() {
    const form = document.querySelector('.guestbook-form');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const nameInput = form.querySelector('.gb-input');
            const messageInput = form.querySelector('.gb-textarea');

            if (nameInput.value.trim() && messageInput.value.trim()) {
                const entries = document.querySelector('.guestbook-entries');

                const entry = document.createElement('div');
                entry.className = 'gb-entry';
                entry.innerHTML = `
                    <div class="gb-avatar">🌟</div>
                    <div class="gb-text">
                        <div class="gb-name">${escapeHtml(nameInput.value)}</div>
                        <div class="gb-date">${new Date().toLocaleDateString()}</div>
                        <p>${escapeHtml(messageInput.value)}</p>
                    </div>
                `;

                entries.insertBefore(entry, entries.firstChild);

                // Clear form
                nameInput.value = '';
                messageInput.value = '';

                // Show thank you message
                alert('Thanks 4 signing my guestbook!! ✨💖');
            }
        });
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ═══════════════════════════════════════════════════════════════════
// START BUTTON
// ═══════════════════════════════════════════════════════════════════

function initStartButton() {
    const startBtn = document.querySelector('.start-btn');

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            // Toggle a simple start menu or show all windows
            document.querySelectorAll('.window').forEach(win => {
                win.style.display = 'block';
            });
        });
    }
}

// ═══════════════════════════════════════════════════════════════════
// RANDOM STICKER POSITIONS
// ═══════════════════════════════════════════════════════════════════

function randomizeStickers() {
    const stickers = document.querySelectorAll('.sticker');

    stickers.forEach(sticker => {
        // Add slight random offset to animation
        const delay = Math.random() * 2;
        sticker.style.animationDelay = delay + 's';
    });
}

// ═══════════════════════════════════════════════════════════════════
// KONAMI CODE EASTER EGG
// ═══════════════════════════════════════════════════════════════════

function initKonamiCode() {
    const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiIndex = 0;

    document.addEventListener('keydown', (e) => {
        if (e.key === konamiCode[konamiIndex]) {
            konamiIndex++;
            if (konamiIndex === konamiCode.length) {
                activateEasterEgg();
                konamiIndex = 0;
            }
        } else {
            konamiIndex = 0;
        }
    });
}

function activateEasterEgg() {
    // Rainbow explosion!
    document.body.style.animation = 'rainbow-flash 0.5s ease-in-out 5';

    const style = document.createElement('style');
    style.textContent = `
        @keyframes rainbow-flash {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
        }
    `;
    document.head.appendChild(style);

    // Spawn lots of stars
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const star = document.createElement('div');
            star.className = 'trail-star';
            star.textContent = '⭐';
            star.style.left = Math.random() * window.innerWidth + 'px';
            star.style.top = Math.random() * window.innerHeight + 'px';
            star.style.fontSize = Math.random() * 30 + 20 + 'px';
            star.style.color = `hsl(${Math.random() * 360}, 100%, 70%)`;
            document.getElementById('cursor-trail').appendChild(star);

            setTimeout(() => star.remove(), 1000);
        }, i * 50);
    }

    setTimeout(() => {
        document.body.style.animation = '';
    }, 2500);
}

// ═══════════════════════════════════════════════════════════════════
// INITIALIZE EVERYTHING
// ═══════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    // Initialize draggable windows
    document.querySelectorAll('.window').forEach(win => {
        new DraggableWindow(win);
    });

    // Initialize all components
    initWindowControls();
    initDesktopIcons();
    initCursorTrail();
    initClock();
    initVisitorCounter();
    initMusicPlayer();
    initGuestbook();
    initStartButton();
    randomizeStickers();
    initKonamiCode();

    // Show the about window by default
    const aboutWindow = document.getElementById('window-about');
    if (aboutWindow) {
        aboutWindow.style.display = 'block';
    }

    console.log(`
    ★彡★彡★彡★彡★彡★彡★彡★彡★彡★彡★彡

       Welcome to my Y2K Portfolio!!

       Try the Konami Code for a surprise!
       ↑↑↓↓←→←→BA

    ★彡★彡★彡★彡★彡★彡★彡★彡★彡★彡★彡
    `);
});

// ═══════════════════════════════════════════════════════════════════
// HANDLE WINDOW RESIZE
// ═══════════════════════════════════════════════════════════════════

window.addEventListener('resize', () => {
    // Keep windows within viewport on resize
    document.querySelectorAll('.window').forEach(win => {
        const rect = win.getBoundingClientRect();
        const maxX = window.innerWidth - win.offsetWidth;
        const maxY = window.innerHeight - win.offsetHeight - 40;

        let left = parseInt(win.style.left) || 0;
        let top = parseInt(win.style.top) || 0;

        if (left > maxX) win.style.left = Math.max(0, maxX) + 'px';
        if (top > maxY) win.style.top = Math.max(30, maxY) + 'px';
    });
});
