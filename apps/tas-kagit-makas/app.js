const choices = ['rock', 'paper', 'scissors'];
const icons = {
    rock: '<i class="fa-solid fa-hand-back-fist"></i>',
    paper: '<i class="fa-solid fa-hand"></i>',
    scissors: '<i class="fa-solid fa-hand-scissors"></i>',
    question: '<i class="fa-solid fa-question"></i>'
};

const choiceBtns = document.querySelectorAll('.choice-btn');
const playerFighter = document.getElementById('player-fighter');
const cpuFighter = document.getElementById('cpu-fighter');
const playerIcon = playerFighter.querySelector('.fighter-icon');
const cpuIcon = cpuFighter.querySelector('.fighter-icon');
const resultText = document.getElementById('result-text');
const playerScoreEl = document.getElementById('player-score');
const cpuScoreEl = document.getElementById('cpu-score');

let playerScore = 0;
let cpuScore = 0;
let isPlaying = false;

// Haptic feedback function
function vibrate(ms) {
    if (navigator.vibrate) {
        navigator.vibrate(ms);
    }
}

choiceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (isPlaying) return;
        playGame(btn.dataset.choice);
    });
});

function playGame(playerChoice) {
    isPlaying = true;
    vibrate(50); // Light haptic when button clicked

    // Reset UI
    resultText.textContent = "Hazırlanıyor...";
    resultText.style.color = "var(--text-main)";
    
    // Set to Rock for shake animation
    playerIcon.innerHTML = icons['rock'];
    cpuIcon.innerHTML = icons['rock'];
    
    // Remove old classes
    playerFighter.className = 'fighter shake-player';
    cpuFighter.className = 'fighter shake-cpu';

    // Wait for animation to finish
    setTimeout(() => {
        const cpuChoice = choices[Math.floor(Math.random() * choices.length)];
        
        // Show actual choices
        playerIcon.innerHTML = icons[playerChoice];
        cpuIcon.innerHTML = icons[cpuChoice];
        
        // Remove shake classes
        playerFighter.classList.remove('shake-player');
        cpuFighter.classList.remove('shake-cpu');
        
        checkWinner(playerChoice, cpuChoice);
        isPlaying = false;
    }, 1500); // 1.5 seconds shake
}

function checkWinner(player, cpu) {
    if (player === cpu) {
        resultText.textContent = "BERABERE!";
        resultText.style.color = "var(--draw-color)";
        playerFighter.classList.add('draw-anim');
        cpuFighter.classList.add('draw-anim');
        vibrate([50, 50, 50]); 
    } else if (
        (player === 'rock' && cpu === 'scissors') ||
        (player === 'paper' && cpu === 'rock') ||
        (player === 'scissors' && cpu === 'paper')
    ) {
        resultText.textContent = "KAZANDIN!";
        resultText.style.color = "var(--win-color)";
        playerFighter.classList.add('win-anim');
        cpuFighter.classList.add('lose-anim');
        playerScore++;
        playerScoreEl.textContent = playerScore;
        vibrate([100, 50, 100]); // Success pattern
    } else {
        resultText.textContent = "KAYBETTİN!";
        resultText.style.color = "var(--lose-color)";
        playerFighter.classList.add('lose-anim');
        cpuFighter.classList.add('win-anim');
        cpuScore++;
        cpuScoreEl.textContent = cpuScore;
        vibrate(300); // Heavy single vibration
    }
}
