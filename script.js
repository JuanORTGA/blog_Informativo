// --- 1. CONFIGURACIÓN DEL CURSOR ---
const cursor = document.querySelector('.cursor');
const cursorDot = document.querySelector('.cursor-dot');

document.addEventListener('mousemove', (e) => {
    cursorDot.style.left = e.clientX + 'px';
    cursorDot.style.top = e.clientY + 'px';
    
    setTimeout(() => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    }, 50);
});

document.addEventListener('mousedown', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(0.5)';
    cursor.style.backgroundColor = 'var(--neon-cyan)';
});

document.addEventListener('mouseup', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    cursor.style.backgroundColor = 'transparent';
});

// --- 2. MATRIX RAIN EFFECT ---
const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const chars = '01ABCDEF<>/';
const fontSize = 14;
const columns = canvas.width / fontSize;
const drops = [];

for(let x = 0; x < columns; x++) {
    drops[x] = 1;
}

function drawMatrix() {
    ctx.fillStyle = 'rgba(3, 5, 8, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = fontSize + 'px monospace';

    for(let i = 0; i < drops.length; i++) {
        const text = chars.charAt(Math.floor(Math.random() * chars.length));
        ctx.fillStyle = Math.random() > 0.95 ? '#FFF' : '#00ff41';
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if(drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
        }
        drops[i]++;
    }
}

setInterval(drawMatrix, 33);

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// --- 3. PARALLAX ENGINE ---
let scrollY = 0;
const parallaxElements = document.querySelectorAll('[data-speed]');

window.addEventListener('scroll', () => {
    scrollY = window.pageYOffset;
    requestAnimationFrame(updateParallax);
});

function updateParallax() {
    parallaxElements.forEach(el => {
        const speed = el.getAttribute('data-speed');
        const transformY = scrollY * speed;
        el.style.transform = `translate3d(0, ${transformY}px, 0)`;
    });
}

// --- 4. TILT EFFECT FOR CARDS ---
const cards = document.querySelectorAll('.js-tilt');

cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
        card.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.1), rgba(255,255,255,0) 50%), rgba(255,255,255,0.03)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        card.style.background = 'rgba(255, 255, 255, 0.03)';
    });
});

// --- 5. TYPEWRITER EFFECT ---
const textElement = document.getElementById('typewriter-text');
const fullText = "La programación ya no es solo escribir código; es la arquitectura de la realidad moderna. 

Desde la bioinformática hasta la exploración espacial, las líneas de código son los ladrillos del mañana. El desarrollador moderno es un artista, un lógico y un visionario.";
let i = 0;
let hasTyped = false;

function typeWriter() {
    if (i < fullText.length) {
        textElement.innerHTML += fullText.charAt(i);
        i++;
        setTimeout(typeWriter, 30);
    } else {
        textElement.style.borderRight = "none";
    }
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !hasTyped) {
            textElement.innerHTML = "";
            hasTyped = true;
            typeWriter();
        }
    });
}, { threshold: 0.5 });

observer.observe(textElement);
