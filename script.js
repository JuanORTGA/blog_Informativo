document.addEventListener('DOMContentLoaded', () => {
    console.log("SYSTEM: Initializing...");

    // --- 1. CONFIGURACIÓN DEL CURSOR ---
    const cursor = document.querySelector('.cursor');
    const cursorDot = document.querySelector('.cursor-dot');

    if (cursor && cursorDot) {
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
    }

    // --- 2. MATRIX RAIN EFFECT ---
    const canvas = document.getElementById('matrix-canvas');
    if (canvas) {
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
    }

    // --- 3. PARALLAX ENGINE ---
    let scrollY = 0;
    const parallaxElements = document.querySelectorAll('[data-speed]');
    window.addEventListener('scroll', () => {
        scrollY = window.pageYOffset;
        requestAnimationFrame(() => {
            parallaxElements.forEach(el => {
                const speed = el.getAttribute('data-speed');
                const transformY = scrollY * speed;
                el.style.transform = `translate3d(0, ${transformY}px, 0)`;
            });
        });
    });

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
    if (textElement) {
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
    }

    // --- 6. SYSTEM BAR CLOCK ---
    function updateClock() {
        const clockEl = document.getElementById('digital-clock');
        if (clockEl) {
            const now = new Date();
            const timeString = now.toLocaleTimeString('es-ES', { hour12: false });
            clockEl.innerText = timeString;
        }
    }
    setInterval(updateClock, 1000);
    updateClock();

    // --- 7. ARCADE SYSTEM (NEURO SNAKE) ---
    const arcadeTrigger = document.getElementById('arcade-trigger');
    const arcadeModal = document.getElementById('arcade-modal');
    
    if (arcadeTrigger && arcadeModal) {
        console.log("SYSTEM: Arcade module loaded.");
        
        const closeModal = document.getElementById('close-modal');
        const gameMenu = document.getElementById('game-menu');
        const gameContainer = document.getElementById('game-container');
        const gameOptions = document.querySelectorAll('.game-option');
        const gameCanvas = document.getElementById('game-canvas');
        const gameCtx = gameCanvas ? gameCanvas.getContext('2d') : null;
        const scoreVal = document.getElementById('score-val');
        const gameOverScreen = document.getElementById('game-over-screen');
        const restartBtn = document.getElementById('restart-btn');
        const backMenuBtn = document.getElementById('back-menu-btn');

        let gameLoopId;
        let snake = [];
        let food = {};
        let direction = 'RIGHT';
        let nextDirection = 'RIGHT';
        let score = 0;
        const gridSize = 20;
        // Check if canvas exists before getting width
        const tileCount = gameCanvas ? gameCanvas.width / gridSize : 20;
        let lastRenderTime = 0;

        arcadeTrigger.addEventListener('click', (e) => {
            console.log("SYSTEM: Launching Arcade...");
            e.preventDefault(); // Prevent any default anchor behavior
            arcadeModal.classList.add('active');
        });

        if(closeModal) {
            closeModal.addEventListener('click', () => {
                arcadeModal.classList.remove('active');
                stopGame();
                resetUI();
            });
        }

        gameOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                const gameType = opt.getAttribute('data-game');
                if (gameType === 'snake') {
                    gameMenu.classList.add('hidden');
                    gameContainer.classList.remove('hidden');
                    initSnakeGame();
                }
            });
        });

        if(backMenuBtn) {
            backMenuBtn.addEventListener('click', () => {
                stopGame();
                resetUI();
            });
        }

        if(restartBtn) {
            restartBtn.addEventListener('click', initSnakeGame);
        }

        function resetUI() {
            gameContainer.classList.add('hidden');
            gameMenu.classList.remove('hidden');
            gameOverScreen.classList.add('hidden');
        }

        function initSnakeGame() {
            if (!gameCanvas) return;
            snake = [{x: 10, y: 10}, {x: 9, y: 10}, {x: 8, y: 10}];
            direction = 'RIGHT';
            nextDirection = 'RIGHT';
            score = 0;
            scoreVal.innerText = score;
            gameOverScreen.classList.add('hidden');
            spawnFood();
            lastRenderTime = 0;
            
            if (gameLoopId) cancelAnimationFrame(gameLoopId);
            window.requestAnimationFrame(gameLoop);
            
            document.addEventListener('keydown', handleInput);
        }

        function stopGame() {
            if (gameLoopId) cancelAnimationFrame(gameLoopId);
            document.removeEventListener('keydown', handleInput);
        }

        function handleInput(e) {
            switch(e.key) {
                case 'ArrowUp': 
                    if (direction !== 'DOWN') nextDirection = 'UP'; break;
                case 'ArrowDown': 
                    if (direction !== 'UP') nextDirection = 'DOWN'; break;
                case 'ArrowLeft': 
                    if (direction !== 'RIGHT') nextDirection = 'LEFT'; break;
                case 'ArrowRight': 
                    if (direction !== 'LEFT') nextDirection = 'RIGHT'; break;
            }
        }

        function gameLoop(currentTime) {
            gameLoopId = window.requestAnimationFrame(gameLoop);
            const secondsSinceLastRender = (currentTime - lastRenderTime) / 1000;
            
            if (secondsSinceLastRender < 1 / (10 + Math.floor(score/50))) return;
            
            lastRenderTime = currentTime;
            update();
            draw();
        }

        function update() {
            direction = nextDirection;
            const head = { ...snake[0] };

            if (direction === 'UP') head.y--;
            if (direction === 'DOWN') head.y++;
            if (direction === 'LEFT') head.x--;
            if (direction === 'RIGHT') head.x++;

            if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
                gameOver();
                return;
            }

            for (let i = 0; i < snake.length; i++) {
                if (head.x === snake[i].x && head.y === snake[i].y) {
                    gameOver();
                    return;
                }
            }

            snake.unshift(head);

            if (head.x === food.x && head.y === food.y) {
                score += 10;
                scoreVal.innerText = score;
                spawnFood();
            } else {
                snake.pop();
            }
        }

        function draw() {
            if (!gameCtx) return;
            gameCtx.fillStyle = 'rgba(0,0,0,0.9)';
            gameCtx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

            gameCtx.strokeStyle = 'rgba(0, 243, 255, 0.05)';
            for(let i=0; i<tileCount; i++) {
                gameCtx.beginPath();
                gameCtx.moveTo(i*gridSize, 0);
                gameCtx.lineTo(i*gridSize, gameCanvas.height);
                gameCtx.stroke();
                
                gameCtx.beginPath();
                gameCtx.moveTo(0, i*gridSize);
                gameCtx.lineTo(gameCanvas.width, i*gridSize);
                gameCtx.stroke();
            }

            snake.forEach((segment, index) => {
                gameCtx.fillStyle = index === 0 ? '#fff' : '#00ff41';
                gameCtx.shadowBlur = 10;
                gameCtx.shadowColor = '#00ff41';
                gameCtx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
            });

            gameCtx.fillStyle = '#ff00ff';
            gameCtx.shadowBlur = 15;
            gameCtx.shadowColor = '#ff00ff';
            gameCtx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
            
            gameCtx.shadowBlur = 0;
        }

        function spawnFood() {
            food = {
                x: Math.floor(Math.random() * tileCount),
                y: Math.floor(Math.random() * tileCount)
            };
            for (let segment of snake) {
                if (food.x === segment.x && food.y === segment.y) {
                    spawnFood();
                    break;
                }
            }
        }

        function gameOver() {
            stopGame();
            gameOverScreen.classList.remove('hidden');
        }
    } else {
        console.error("SYSTEM ERROR: Arcade elements not found.");
    }
});