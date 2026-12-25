// Aura Glide - Premium Engine (Vanilla JS)

const config = {
    gravity: 0.22,
    jumpForce: -6.5,
    baseSpeed: 3.5,
    obstacleWidth: 70,
    gapSize: 220,
    minObstacleHeight: 80,
    spawnRate: 1600,
    playerRadius: 22,
    nearMissThreshold: 15,
    colors: {
        bgTop: '#050711',
        bgBottom: '#151b2e',
        accent1: '#d48852',
        accent2: '#4deeea',
        obstacleBase: '#1c2841',
        obstacleMid: '#3a5078',
        obstacleEdge: '#4deeea',
        obstacleGlow: 'rgba(77, 238, 234, 0.6)'
    }
};

function safeGetItem(key) {
    try { return localStorage.getItem(key); } catch(e) { return null; }
}
function safeSetItem(key, val) {
    try { localStorage.setItem(key, val); } catch(e) {}
}

const state = {
    current: 'MENU',
    score: 0,
    highScore: parseInt(safeGetItem('auraGlide_highscore')) || 0,
    totalGames: parseInt(safeGetItem('auraGlide_totalGames')) || 0,
    totalObs: parseInt(safeGetItem('auraGlide_totalObs')) || 0,
    muted: safeGetItem('auraGlide_muted') === 'true',
    lastTime: 0,
    speedMultiplier: 1,
    screenShake: 0,
    flashOpacity: 0
};

let animationId = null;

// DOM Elements
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const charImg = document.getElementById('game-character-img');

const screens = {
    menu: document.getElementById('main-menu'),
    ready: document.getElementById('ready-screen'),
    hud: document.getElementById('game-hud'),
    pause: document.getElementById('pause-screen'),
    gameOver: document.getElementById('game-over-screen')
};

const ui = {
    score: document.getElementById('current-score'),
    endScore: document.getElementById('end-score'),
    endHighScore: document.getElementById('end-highscore'),
    menuHighScore: document.getElementById('menu-highscore'),
    menuTotalGames: document.getElementById('menu-total-games'),
    menuTotalObs: document.getElementById('menu-total-obs'),
    newRecord: document.getElementById('new-record-badge'),
    muteIcon: document.getElementById('mute-icon'),
    readyText: document.getElementById('ready-text')
};

// --- Game Entities ---
let player = { x: 0, y: 0, velocity: 0, rotation: 0, glow: 0 };
let obstacles = [];
let particles = [];
let floatingTexts = []; // For Near Miss

// Parallax Layers
let parallax = {
    stars: [],
    buildings: [],
    fog: []
};

let obstacleTimer = 0;

// Canvas Setup
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParallax(); // Re-init on resize
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function initParallax() {
    parallax.stars = [];
    parallax.buildings = [];
    parallax.fog = [];
    
    // Distant Stars/Lights (Slow)
    for (let i = 0; i < 60; i++) {
        parallax.stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2,
            speed: Math.random() * 0.1 + 0.05,
            opacity: Math.random() * 0.5 + 0.1
        });
    }
    
    // Mid Buildings (Medium)
    for (let i = 0; i < 15; i++) {
        parallax.buildings.push({
            x: Math.random() * canvas.width,
            w: Math.random() * 80 + 40,
            h: Math.random() * (canvas.height * 0.4) + 100,
            speed: Math.random() * 0.2 + 0.2,
            color: `rgba(20, 25, 40, ${Math.random() * 0.3 + 0.3})`
        });
    }
    
    // Fore Fog/Dust (Fast, small particles instead of huge circles)
    for (let i = 0; i < 25; i++) {
        parallax.fog.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 3 + 1, // Much smaller!
            speed: Math.random() * 0.5 + 0.4,
            opacity: Math.random() * 0.3 + 0.1
        });
    }
}

function resetGame() {
    player = {
        x: canvas.width * 0.3,
        y: canvas.height / 2,
        velocity: 0,
        rotation: 0,
        glow: 0
    };
    obstacles = [];
    particles = [];
    floatingTexts = [];
    obstacleTimer = 0;
    state.score = 0;
    state.speedMultiplier = 1;
    updateScoreUI();
    initParallax();
}

// --- Input Handling ---
function triggerJump() {
    if (state.current === 'PLAYING') {
        player.velocity = config.jumpForce;
        player.glow = 1; // Instant glow effect
        spawnParticles(player.x - config.playerRadius, player.y, 4, config.colors.accent2, 'spark');
        playSound('jump');
    } else if (state.current === 'MENU') {
        prepareGame();
    } else if (state.current === 'GAMEOVER') {
        prepareGame();
    }
}

function handleInput(e) {
    if (e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        triggerJump();
    }
}

// Support touch on buttons properly by stopping propagation if needed
document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('touchstart', (e) => {
        // Let the click event happen, but prevent game jump
        e.stopPropagation();
    }, { passive: true });
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        triggerJump();
    }
    if (e.code === 'KeyR' && state.current === 'GAMEOVER') {
        prepareGame();
    }
    if (e.code === 'Escape' && (state.current === 'PLAYING' || state.current === 'PAUSED')) {
        togglePause();
    }
});
window.addEventListener('touchstart', handleInput, { passive: false });
window.addEventListener('mousedown', (e) => {
    if (e.target.tagName !== 'BUTTON') handleInput(e);
});

// UI Listeners
document.getElementById('btn-play').addEventListener('click', prepareGame);
document.getElementById('btn-restart').addEventListener('click', prepareGame);
document.getElementById('btn-restart-pause').addEventListener('click', prepareGame);
document.getElementById('btn-pause').addEventListener('click', togglePause);
document.getElementById('btn-resume').addEventListener('click', togglePause);
document.getElementById('btn-mute').addEventListener('click', toggleMute);

document.querySelectorAll('.secondary-btn').forEach(btn => {
    if(btn.id === 'btn-home' || btn.id === 'btn-home-pause') {
        btn.addEventListener('click', goHome);
    }
});

// --- State Management ---
function switchScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    if (screenName === 'MENU') screens.menu.classList.add('active');
    else if (screenName === 'READY') screens.ready.classList.add('active');
    else if (screenName === 'PLAYING') screens.hud.classList.add('active');
    else if (screenName === 'PAUSED') screens.pause.classList.add('active');
    else if (screenName === 'GAMEOVER') screens.gameOver.classList.add('active');
}

function updateMenuStats() {
    ui.menuHighScore.textContent = state.highScore;
    ui.menuTotalGames.textContent = state.totalGames;
    ui.menuTotalObs.textContent = state.totalObs;
}
updateMenuStats();

function prepareGame() {
    resetGame();
    state.current = 'READY';
    switchScreen('READY');
    
    // Transition Sequence
    ui.readyText.textContent = "READY?";
    ui.readyText.classList.remove('pop');
    
    // Stop any loops before using setTimeout to avoid overlapping
    if (animationId) cancelAnimationFrame(animationId);
    renderStaticBg(); // Draw once for background
    
    setTimeout(() => {
        if(state.current !== 'READY') return;
        ui.readyText.textContent = "GO!";
        playSound('score'); // Using score sound as a chime
        ui.readyText.classList.add('pop'); // Trigger css animation if added later
        
        setTimeout(() => {
            if(state.current !== 'READY') return;
            startGame();
        }, 400);
    }, 700);
}

function renderStaticBg() {
    drawBackground();
    drawPlayer();
}

function startGame() {
    state.current = 'PLAYING';
    switchScreen('PLAYING');
    state.lastTime = performance.now();
    
    state.totalGames++;
    safeSetItem('auraGlide_totalGames', state.totalGames);
    
    if (animationId) cancelAnimationFrame(animationId);
    animationId = requestAnimationFrame(gameLoop);
}

function goHome() {
    state.current = 'MENU';
    updateMenuStats();
    switchScreen('MENU');
    resetGame();
    if (animationId) cancelAnimationFrame(animationId);
    animationId = requestAnimationFrame(renderMenuBg);
}

function togglePause() {
    if (state.current === 'PLAYING') {
        state.current = 'PAUSED';
        switchScreen('PAUSED');
    } else if (state.current === 'PAUSED') {
        state.current = 'PLAYING';
        switchScreen('PLAYING');
        state.lastTime = performance.now();
        if (animationId) cancelAnimationFrame(animationId);
        animationId = requestAnimationFrame(gameLoop);
    }
}

function gameOver() {
    state.current = 'GAMEOVER';
    playSound('crash');
    state.screenShake = 20;
    state.flashOpacity = 1;
    
    spawnParticles(player.x, player.y, 40, config.colors.accent1, 'burst');
    
    let isNewRecord = false;
    if (state.score > state.highScore) {
        state.highScore = state.score;
        safeSetItem('auraGlide_highscore', state.highScore);
        isNewRecord = true;
        
        // Confetti burst for high score
        setTimeout(() => {
            spawnParticles(canvas.width/2, canvas.height/3, 80, null, 'confetti');
            playSound('highscore');
        }, 500);
    }
    
    // Save total obstacles
    safeSetItem('auraGlide_totalObs', state.totalObs);
    
    setTimeout(() => {
        switchScreen('GAMEOVER');
        ui.endScore.textContent = state.score;
        ui.endHighScore.textContent = state.highScore;
        if (isNewRecord && state.score > 0) {
            ui.newRecord.classList.remove('hidden');
        } else {
            ui.newRecord.classList.add('hidden');
        }
    }, 500);
}

function updateScoreUI() {
    ui.score.textContent = state.score;
    ui.score.classList.remove('score-pop');
    void ui.score.offsetWidth; // trigger reflow
    ui.score.classList.add('score-pop');
}

// --- Particle & Text Systems ---
function spawnParticles(x, y, count, color, type='burst') {
    const colors = [config.colors.accent1, config.colors.accent2, '#ffffff'];
    for (let i = 0; i < count; i++) {
        let p = {
            x: x, y: y, life: 1, type: type
        };
        
        if (type === 'spark') {
            p.vx = (Math.random() - 1.0) * 5 - 2; // Move left/up
            p.vy = (Math.random() - 0.5) * 5;
            p.color = color;
            p.size = Math.random() * 2 + 1;
            p.decay = 0.03;
        } else if (type === 'burst') {
            p.vx = (Math.random() - 0.5) * 12;
            p.vy = (Math.random() - 0.5) * 12;
            p.color = color;
            p.size = Math.random() * 5 + 2;
            p.decay = 0.015;
        } else if (type === 'confetti') {
            p.vx = (Math.random() - 0.5) * 15;
            p.vy = (Math.random() - 1.0) * 10;
            p.color = colors[Math.floor(Math.random() * colors.length)];
            p.size = Math.random() * 6 + 3;
            p.decay = 0.005;
        }
        particles.push(p);
    }
}

function spawnFloatingText(text, x, y, color) {
    floatingTexts.push({
        text: text,
        x: x,
        y: y,
        life: 1,
        color: color
    });
}

function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.type === 'confetti') p.vy += 0.1; // gravity
        
        p.life -= p.decay * (dt/16);
        if (p.life <= 0) particles.splice(i, 1);
    }
    
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        let t = floatingTexts[i];
        t.y -= 1 * (dt/16); // float up
        t.life -= 0.02 * (dt/16);
        if (t.life <= 0) floatingTexts.splice(i, 1);
    }
}

function drawParticles() {
    // Regular Particles
    particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        if (p.type === 'confetti') {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.life * 5);
            ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
            ctx.restore();
        } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
    });
    ctx.globalAlpha = 1;
    
    // Floating Texts
    ctx.textAlign = "center";
    ctx.font = "800 24px Outfit";
    floatingTexts.forEach(t => {
        ctx.fillStyle = t.color;
        ctx.globalAlpha = t.life;
        ctx.fillText(t.text, t.x, t.y);
    });
    ctx.globalAlpha = 1;
}

// --- Sound System ---
let audioCtx = null;
function initAudio() {
    if (audioCtx) return;
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
            audioCtx = new AudioContext();
        }
    } catch (e) {
        console.warn("AudioContext not supported or blocked", e);
    }
}

ui.muteIcon.textContent = state.muted ? '🔇' : '🔊';

function toggleMute() {
    state.muted = !state.muted;
    safeSetItem('auraGlide_muted', state.muted);
    ui.muteIcon.textContent = state.muted ? '🔇' : '🔊';
}

function playSound(type) {
    if (state.muted) return;
    initAudio();
    if (!audioCtx) return;
    
    try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        const now = audioCtx.currentTime;
        // ... (rest of audio logic)
        
        if (type === 'jump') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(500, now + 0.1);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'score') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.setValueAtTime(660, now + 0.05);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.linearRampToValueAtTime(0, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
        } else if (type === 'nearMiss') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(800, now);
            gain.gain.setValueAtTime(0.03, now);
            gain.gain.linearRampToValueAtTime(0, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'crash') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(100, now);
            osc.frequency.exponentialRampToValueAtTime(10, now + 0.3);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        } else if (type === 'highscore') {
            osc.type = 'triangle';
            [400, 500, 600, 800].forEach((freq, i) => {
                osc.frequency.setValueAtTime(freq, now + i*0.1);
            });
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.linearRampToValueAtTime(0, now + 0.5);
            osc.start(now);
            osc.stop(now + 0.5);
        }
    } catch(e) {
        console.warn('Audio could not be played', e);
    }
}

// --- Main Loop Logic ---
function update(dt) {
    // Dynamic difficulty curve
    state.speedMultiplier = 1 + (state.score * 0.015);
    const currentSpeed = config.baseSpeed * state.speedMultiplier;
    
    // Player Physics
    player.velocity += config.gravity;
    player.y += player.velocity;
    
    // Dynamic rotation and glow decay
    player.rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, (player.velocity * 0.1)));
    if (player.glow > 0) player.glow -= 0.05 * (dt/16);
    if (player.glow < 0) player.glow = 0;
    
    // Bounds check
    if (player.y - config.playerRadius < 0) {
        player.y = config.playerRadius;
        player.velocity = 0;
    }
    if (player.y + config.playerRadius > canvas.height) {
        gameOver();
    }
    
    // Obstacle logic
    obstacleTimer += dt;
    const spawnInterval = Math.max(900, config.spawnRate / state.speedMultiplier);
    
    if (obstacleTimer > spawnInterval) {
        obstacleTimer = 0;
        
        let currentGap = Math.max(140, config.gapSize - (state.score * 1.5));
        let minH = config.minObstacleHeight;
        let maxH = canvas.height - minH - currentGap;
        let topHeight = Math.floor(Math.random() * (maxH - minH + 1) + minH);
        
        obstacles.push({
            x: canvas.width,
            topHeight: topHeight,
            bottomY: topHeight + currentGap,
            passed: false,
            nearMissed: false
        });
    }
    
    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.x -= currentSpeed;
        
        // Scoring
        if (!obs.passed && player.x > obs.x + config.obstacleWidth) {
            obs.passed = true;
            state.score++;
            state.totalObs++;
            updateScoreUI();
            playSound('score');
            spawnParticles(player.x, player.y, 10, config.colors.accent2, 'burst');
        }
        
        // Near Miss Logic
        if (!obs.nearMissed && player.x > obs.x && player.x < obs.x + config.obstacleWidth) {
            let distTop = Math.abs((player.y - config.playerRadius) - obs.topHeight);
            let distBottom = Math.abs((player.y + config.playerRadius) - obs.bottomY);
            
            if (distTop < config.nearMissThreshold || distBottom < config.nearMissThreshold) {
                obs.nearMissed = true;
                playSound('nearMiss');
                spawnFloatingText("NEAR MISS!", player.x, player.y - 40, config.colors.accent2);
                spawnParticles(player.x, player.y, 5, config.colors.accent2, 'spark');
            }
        }
        
        // Collision
        let hitBoxPad = 6; // Forgiveness
        let hitTop = (player.x + config.playerRadius - hitBoxPad > obs.x && 
                      player.x - config.playerRadius + hitBoxPad < obs.x + config.obstacleWidth &&
                      player.y - config.playerRadius + hitBoxPad < obs.topHeight);
                      
        let hitBottom = (player.x + config.playerRadius - hitBoxPad > obs.x && 
                         player.x - config.playerRadius + hitBoxPad < obs.x + config.obstacleWidth &&
                         player.y + config.playerRadius - hitBoxPad > obs.bottomY);
        
        if (hitTop || hitBottom) {
            gameOver();
        }
        
        if (obs.x + config.obstacleWidth < 0) {
            obstacles.splice(i, 1);
        }
    }
    
    // Parallax update
    parallax.stars.forEach(s => { s.x -= s.speed * currentSpeed; if (s.x < 0) s.x = canvas.width; });
    parallax.buildings.forEach(b => { b.x -= b.speed * currentSpeed; if (b.x + b.w < 0) b.x = canvas.width; });
    parallax.fog.forEach(f => { f.x -= f.speed * currentSpeed; if (f.x < 0) f.x = canvas.width; });
    
    updateParticles(dt);
    
    if (state.screenShake > 0) {
        state.screenShake *= 0.85;
        if (state.screenShake < 0.5) state.screenShake = 0;
    }
    if (state.flashOpacity > 0) {
        state.flashOpacity -= dt * 0.003;
        if (state.flashOpacity < 0) state.flashOpacity = 0;
    }
}

// --- Rendering ---
function drawBackground() {
    // Dynamic BG Color based on score
    let shift = Math.min(1, state.score / 50);
    
    let grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, config.colors.bgTop);
    grad.addColorStop(1, config.colors.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Layer 1: Stars/Distant Lights
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    parallax.stars.forEach(s => {
        ctx.globalAlpha = s.opacity;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI*2);
        ctx.fill();
    });
    
    // Layer 2: Mid Buildings (Silhouettes)
    parallax.buildings.forEach(b => {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, canvas.height - b.h, b.w, b.h);
    });
    
    // Layer 3: Foreground Fog (Draw at the very end usually, but we draw behind player here)
    ctx.globalAlpha = 1;
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    
    // Squash/Stretch effect based on velocity
    let scaleX = 1 - Math.min(0.2, Math.abs(player.velocity) * 0.015);
    let scaleY = 1 + Math.min(0.2, Math.abs(player.velocity) * 0.015);
    ctx.scale(scaleX, scaleY);
    ctx.rotate(player.rotation);
    
    // Glow effect (base + dynamic)
    let dynamicGlow = player.glow * 10;
    ctx.shadowColor = config.colors.accent1;
    ctx.shadowBlur = 15 + dynamicGlow;
    
    // Mask to Circle
    ctx.beginPath();
    ctx.arc(0, 0, config.playerRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    
    if (charImg.complete && charImg.naturalHeight !== 0) {
        ctx.drawImage(charImg, -config.playerRadius, -config.playerRadius, config.playerRadius * 2, config.playerRadius * 2);
    } else {
        ctx.fillStyle = config.colors.accent1;
        ctx.fill();
    }
    
    ctx.shadowBlur = 0; 
    
    // Outline / Rim Light
    ctx.lineWidth = 3;
    ctx.strokeStyle = player.glow > 0.5 ? '#fff' : config.colors.accent1; // White flash on jump
    ctx.stroke();
    
    ctx.restore();
}

function draw() {
    ctx.save();
    
    if (state.screenShake > 0) {
        let dx = (Math.random() - 0.5) * state.screenShake;
        let dy = (Math.random() - 0.5) * state.screenShake;
        ctx.translate(dx, dy);
    }
    
    drawBackground();
    
    // Draw obstacles (Soft 3D look with clear visibility)
    obstacles.forEach(obs => {
        // Gradient for 3D depth, made brighter so they don't blend with background
        let gradTop = ctx.createLinearGradient(obs.x, 0, obs.x + config.obstacleWidth, 0);
        gradTop.addColorStop(0, config.colors.obstacleBase);
        gradTop.addColorStop(0.5, config.colors.obstacleMid);
        gradTop.addColorStop(1, config.colors.obstacleBase);
        
        ctx.fillStyle = gradTop;
        
        // Shadow for depth
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = -8;
        
        // Top Pipe
        ctx.fillRect(obs.x, 0, config.obstacleWidth, obs.topHeight);
        // Bottom Pipe
        ctx.fillRect(obs.x, obs.bottomY, config.obstacleWidth, canvas.height - obs.bottomY);
        
        ctx.shadowColor = 'transparent'; // reset
        
        // Bright Neon Rims (edges) so the boundaries are perfectly clear
        ctx.lineWidth = 3;
        ctx.strokeStyle = config.colors.obstacleEdge;
        ctx.strokeRect(obs.x, 0, config.obstacleWidth, obs.topHeight);
        ctx.strokeRect(obs.x, obs.bottomY, config.obstacleWidth, canvas.height - obs.bottomY);
        
        // Glowing End Caps (neon effect at the gap)
        ctx.shadowColor = config.colors.obstacleEdge;
        ctx.shadowBlur = 20;
        ctx.fillStyle = config.colors.obstacleEdge;
        
        // Cap Top
        ctx.fillRect(obs.x - 4, obs.topHeight - 10, config.obstacleWidth + 8, 10);
        // Cap Bottom
        ctx.fillRect(obs.x - 4, obs.bottomY, config.obstacleWidth + 8, 10);
        
        ctx.shadowColor = 'transparent';
    });
    
    // Foreground Fog over obstacles
    ctx.fillStyle = config.colors.accent2;
    parallax.fog.forEach(f => {
        ctx.globalAlpha = f.opacity;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI*2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;
    
    drawParticles();
    
    if (state.current !== 'GAMEOVER' || state.flashOpacity > 0.5) {
        drawPlayer();
    }
    
    if (state.flashOpacity > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${state.flashOpacity})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    ctx.restore();
}

function gameLoop(timestamp) {
    if (state.current !== 'PLAYING' && state.current !== 'GAMEOVER') return;
    
    let dt = timestamp - state.lastTime;
    state.lastTime = timestamp;
    if (dt > 100) dt = 16; 
    
    if (state.current === 'PLAYING') {
        update(dt);
    } else if (state.current === 'GAMEOVER') {
        updateParticles(dt);
        if (state.screenShake > 0) state.screenShake *= 0.9;
        if (state.flashOpacity > 0) state.flashOpacity -= dt * 0.003;
    }
    
    draw();
    
    animationId = requestAnimationFrame(gameLoop);
}

function renderMenuBg(timestamp) {
    if (state.current !== 'MENU') return;
    
    let dt = timestamp - (state.lastTime || timestamp);
    state.lastTime = timestamp;
    if (dt > 100) dt = 16;
    
    parallax.stars.forEach(s => { s.x -= s.speed * 2; if (s.x < 0) s.x = canvas.width; });
    parallax.buildings.forEach(b => { b.x -= b.speed * 2; if (b.x + b.w < 0) b.x = canvas.width; });
    parallax.fog.forEach(f => { f.x -= f.speed * 2; if (f.x < 0) f.x = canvas.width; });
    
    drawBackground();
    
    // Draw idle player in background occasionally? No, player is in UI.
    
    animationId = requestAnimationFrame(renderMenuBg);
}

// Init Game State
initParallax();
switchScreen('MENU');
animationId = requestAnimationFrame(renderMenuBg);
