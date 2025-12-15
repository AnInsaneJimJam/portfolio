/**
 * Core Portfolio Script
 * - Custom Cursor
 * - Text Decryption Effect
 * - ZK Particle Network Canvas
 * - Scroll Observer
 */

/* --- Custom Cursor --- */
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;

    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;

    cursorOutline.animate({
        left: `${posX}px`,
        top: `${posY}px`
    }, { duration: 500, fill: "forwards" });
});

const interactiveElements = document.querySelectorAll('a, button, .project-card');
interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorOutline.style.width = '60px';
        cursorOutline.style.height = '60px';
        cursorOutline.style.backgroundColor = 'rgba(255, 255, 0, 0.1)';
        cursorOutline.style.mixBlendMode = 'normal';
    });

    el.addEventListener('mouseleave', () => {
        cursorOutline.style.width = '40px';
        cursorOutline.style.height = '40px';
        cursorOutline.style.backgroundColor = 'transparent';
        cursorOutline.style.mixBlendMode = 'difference';
    });
});

/* --- Text Decryption Effect --- */
class TextScramble {
    constructor(el) {
        this.el = el;
        this.chars = '!<>-_\\/[]{}—=+*^?#________';
        this.update = this.update.bind(this);
    }

    setText(newText) {
        const oldText = this.el.innerText;
        const length = Math.max(oldText.length, newText.length);
        const promise = new Promise((resolve) => this.resolve = resolve);
        this.queue = [];

        for (let i = 0; i < length; i++) {
            const from = oldText[i] || '';
            const to = newText[i] || '';
            const start = Math.floor(Math.random() * 40);
            const end = start + Math.floor(Math.random() * 40);
            this.queue.push({ from, to, start, end });
        }

        cancelAnimationFrame(this.frameRequest);
        this.frame = 0;
        this.update();
        return promise;
    }

    update() {
        let output = '';
        let complete = 0;

        for (let i = 0, n = this.queue.length; i < n; i++) {
            let { from, to, start, end, char } = this.queue[i];
            if (this.frame >= end) {
                complete++;
                output += to;
            } else if (this.frame >= start) {
                if (!char || Math.random() < 0.28) {
                    char = this.randomChar();
                    this.queue[i].char = char;
                }
                output += `<span class="dud">${char}</span>`;
            } else {
                output += from;
            }
        }

        this.el.innerHTML = output;

        if (complete === this.queue.length) {
            this.resolve();
        } else {
            this.frameRequest = requestAnimationFrame(this.update);
            this.frame++;
        }
    }

    randomChar() {
        return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
}

// Initialize Decryption on Subtitle
const subtitle = document.querySelector('.subtitle');
if (subtitle) {
    const fx = new TextScramble(subtitle);
    let counter = 0;
    const phrases = [
        'Zero Knowledge & DeFi Architect',
        'Cryptography Enthusiast',
        'Solving Privacy at Scale'
    ];

    const next = () => {
        fx.setText(phrases[counter]).then(() => {
            setTimeout(next, 3000);
        });
        counter = (counter + 1) % phrases.length;
    };

    next();
}

/* --- Scroll Observer --- */
const observerOptions = {
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            if (entry.target.classList.contains('project-card')) {
                // Staggered delay handled via CSS or pure index if needed
            }
        }
    });
}, observerOptions);

document.querySelectorAll('.project-card, .section-title, .about-text').forEach(el => {
    observer.observe(el);
});


/* --- ZK Particle Network Canvas --- */
const canvas = document.getElementById('zk-canvas');
const ctx = canvas.getContext('2d');
let width, height;
let particles = [];

// Configuration
const particleCount = window.innerWidth < 768 ? 40 : 100; // Reduce for mobile
const connectionDistance = 150;
const mouseDistance = 200;

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 2 + 1;
        this.color = '#FFFF00'; // Banana Yellow
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        // Bounce off edges
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        // Mouse interaction
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouseDistance) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = (mouseDistance - distance) / mouseDistance;
            const directionX = forceDirectionX * force * 0.6;
            const directionY = forceDirectionY * force * 0.6;

            this.vx -= directionX;
            this.vy -= directionY;
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

let mouse = { x: null, y: null };

window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

function initCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function animateCanvas() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        // Connect particles
        for (let j = i; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < connectionDistance) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255, 255, 0, ${1 - distance / connectionDistance})`;
                ctx.lineWidth = 1;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animateCanvas);
}

window.addEventListener('resize', initCanvas);

initCanvas();
animateCanvas(); // Start animations

/* =========================================
   Boot Sequence Animation
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {
    const bootOverlay = document.getElementById('boot-overlay');
    const terminalText = document.getElementById('terminal-text-area');

    // Disable scroll initially
    document.body.style.overflow = 'hidden';

    const promptHTML = `<span class="cmd-user">root</span>@<span class="cmd-host">0xJimJam</span>:<span class="cmd-path">~</span>$ `;

    // Helper to create a new line with prompt
    function createLine(content = '', isPrompt = false) {
        const line = document.createElement('div');
        line.className = 'terminal-line';
        if (isPrompt) {
            line.innerHTML = promptHTML + content;
        } else {
            line.innerHTML = content;
        }
        terminalText.appendChild(line);
        return line;
    }

    // Helper to type text into an element
    async function typeText(element, text, speed = 50) {
        // Find the last text node or create one
        // Simpler: just append text to innerHTML for this effect
        // We need to type ONLY the text part, preserving the prompt span if it exists
        // But for "portfolio init", we can just append chars to the line

        for (let i = 0; i < text.length; i++) {
            element.innerHTML += text.charAt(i);
            await new Promise(r => setTimeout(r, speed));
        }
    }

    async function runBootSequence() {
        // Initial delay
        await new Promise(r => setTimeout(r, 800));

        // Line 1: Prompt + Typing command
        const line1 = document.createElement('div');
        line1.className = 'terminal-line';
        line1.innerHTML = promptHTML; // Start with prompt
        // Add a cursor
        const cursor = document.createElement('span');
        cursor.className = 'boot-cursor';
        line1.appendChild(cursor);
        terminalText.appendChild(line1);

        // Type "portfolio init"
        const command = "portfolio init";
        for (let i = 0; i < command.length; i++) {
            // Insert before cursor
            cursor.before(command.charAt(i));
            await new Promise(r => setTimeout(r, 100)); // Typing speed
        }

        // Delay before "Enter"
        await new Promise(r => setTimeout(r, 600));

        // Move cursor to next actions (remove from line 1)
        cursor.remove();

        // Line 2: Output "Initialising..."
        const line2 = createLine("Initialising portfolio website....");
        await new Promise(r => setTimeout(r, 800));

        // Line 3: Output "Building ZK..."
        const line3 = createLine("Building a ZK proof(Not really)....");
        await new Promise(r => setTimeout(r, 1500)); // Longer pause for effect

        // Line 4: Success/Done
        const line4 = createLine("<span style='color: #00ff00'>>> Success. Launching.</span>");
        await new Promise(r => setTimeout(r, 800));

        // Fade Out
        bootOverlay.classList.add('fade-out');

        // Allow scroll again
        document.body.style.overflow = 'auto';

        // Remove from DOM after transition
        setTimeout(() => {
            bootOverlay.remove();

            // Trigger other animations (e.g. Hero text) if needed
            // The existing scroll observer handles them as they appear
        }, 1000);
    }

    // Start the sequence
    runBootSequence();
});

console.log("ZK Proof Generation in Progress...");
