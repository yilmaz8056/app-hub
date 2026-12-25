document.addEventListener('DOMContentLoaded', () => {
    const cube1 = document.getElementById('cube1');
    const cube2 = document.getElementById('cube2');
    const rollBtn = document.getElementById('rollBtn');
    const toggleDiceBtn = document.getElementById('toggleDiceBtn');
    const scene = document.querySelector('.scene');
    const resultText = document.getElementById('resultText');
    const diceOverlay = document.getElementById('diceOverlay');
    const enableShakeBtn = document.getElementById('enableShakeBtn');
    const shakeAlert = document.getElementById('shakeAlert');

    let isRolling = false;
    let isSingleDice = false;
    let shakePermissionGranted = false;

    // Yüzey rotasyon mapping'i (Zarda gelen sayıya göre div'in döneceği açılar)
    const rotations = {
        1: { x: 0, y: 0 },
        2: { x: 90, y: 0 },
        3: { x: 0, y: -90 },
        4: { x: 0, y: 90 },
        5: { x: -90, y: 0 },
        6: { x: 0, y: -180 }
    };

    function getRandomWait(min, max) {
        return Math.floor(Math.random() * (max - min + 1) + min);
    }

    function rollDiceAction() {
        if (isRolling) return;
        isRolling = true;
        
        resultText.classList.remove('visible');
        diceOverlay.classList.remove('flash');
        
        // Hızlı dönme efekti için sınıf ekle
        cube1.classList.add('rolling');
        if (!isSingleDice) cube2.classList.add('rolling');

        // Titreşim (Sadece Android/Mobil cihazlarda çalışır)
        if (navigator.vibrate) {
            navigator.vibrate([50, 50, 50]);
        }

        setTimeout(() => {
            // Animasyonu durdur
            cube1.classList.remove('rolling');
            if (!isSingleDice) cube2.classList.remove('rolling');

            // Rastgele sayılar üret
            const roll1 = Math.floor(Math.random() * 6) + 1;
            const roll2 = Math.floor(Math.random() * 6) + 1;

            // Rastgele ekstra dönüşler ekle (daha gerçekçi durması için)
            const extraX1 = Math.floor(Math.random() * 4) * 360;
            const extraY1 = Math.floor(Math.random() * 4) * 360;
            const extraX2 = Math.floor(Math.random() * 4) * 360;
            const extraY2 = Math.floor(Math.random() * 4) * 360;

            const t1 = rotations[roll1];
            cube1.style.transform = `translateZ(-50px) rotateX(${t1.x + extraX1}deg) rotateY(${t1.y + extraY1}deg)`;

            const t2 = rotations[roll2];
            if (!isSingleDice) {
                cube2.style.transform = `translateZ(-50px) rotateX(${t2.x + extraX2}deg) rotateY(${t2.y + extraY2}deg)`;
            }

            // Flash efekti ve sonuç metni gösterimi
            setTimeout(() => {
                diceOverlay.classList.add('flash');
                if (navigator.vibrate) navigator.vibrate(100);
                
                const total = isSingleDice ? roll1 : roll1 + roll2;
                resultText.textContent = total.toString();
                resultText.classList.add('visible');
                
                isRolling = false;
            }, 1500); // Cube CSS transition süresine uygun (1.5s)

        }, 500); // 0.5s hızlı dönme
    }

    // Buton Tetikleyici
    rollBtn.addEventListener('click', rollDiceAction);

    // Tek/Çift Zar Değiştirici
    toggleDiceBtn.addEventListener('click', () => {
        if(isRolling) return;
        isSingleDice = !isSingleDice;
        if (isSingleDice) {
            scene.classList.add('single-dice');
            toggleDiceBtn.innerHTML = '<i class="fa-solid fa-dice-one"></i>';
        } else {
            scene.classList.remove('single-dice');
            toggleDiceBtn.innerHTML = '<i class="fa-solid fa-dice"></i>';
        }
        resultText.classList.remove('visible');
        resultText.textContent = "Zarları At!";
    });

    // DeviceMotion (Salla At) Algoritması
    let lastX = null, lastY = null, lastZ = null;
    let shakeThreshold = 15; // Hassasiyet

    function handleMotion(e) {
        if(isRolling) return;
        let acc = e.accelerationIncludingGravity;
        if(!acc) return;

        let curX = acc.x;
        let curY = acc.y;
        let curZ = acc.z;

        if (lastX !== null) {
            let diffX = Math.abs(lastX - curX);
            let diffY = Math.abs(lastY - curY);
            let diffZ = Math.abs(lastZ - curZ);

            if (diffX > shakeThreshold || diffY > shakeThreshold || diffZ > shakeThreshold) {
                rollDiceAction();
            }
        }
        lastX = curX;
        lastY = curY;
        lastZ = curZ;
    }

    // İzin isteme kontrolü (Özellik iOS 13+ ve bazı yeni Android tarayıcıları için gerekebilir)
    enableShakeBtn.addEventListener('click', () => {
        if (typeof DeviceMotionEvent.requestPermission === 'function') {
            DeviceMotionEvent.requestPermission()
                .then(permissionState => {
                    if (permissionState === 'granted') {
                        window.addEventListener('devicemotion', handleMotion);
                        shakeAlert.innerHTML = '<p style="color:var(--success);font-weight:bold;">Sallama Aktif!</p>';
                        setTimeout(() => shakeAlert.classList.add('hidden'), 2000);
                    }
                })
                .catch(console.error);
        } else {
            // Non-iOS 13+ devices
            window.addEventListener('devicemotion', handleMotion);
            shakeAlert.innerHTML = '<p style="color:var(--success);font-weight:bold;">Sallama Aktif!</p>';
            setTimeout(() => shakeAlert.classList.add('hidden'), 2000);
        }
    });

    // Zaten desteklenmiyorsa veya HTTP'de ise sensör uyarısını gizle
    if (!window.DeviceMotionEvent) {
        shakeAlert.classList.add('hidden');
    }
});
