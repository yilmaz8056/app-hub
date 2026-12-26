class Scanner {
  constructor() {
    this.codeReader = null;
    this.isPlaying = false;
    this.activeTrack = null;
    this.torchOn = false;
    this.lastBarcode = '';
    this.lastScanTime = 0;
  }

  getAllProducts() {
    const base = Array.isArray(window.MOCK_PRODUCTS) ? window.MOCK_PRODUCTS : [];
    const custom = window.store?.state?.customProducts || [];
    return [...base, ...custom];
  }

  async start() {
    const overlay = document.getElementById('scanner-overlay');
    const video = document.getElementById('camera-stream');
    const fallback = document.getElementById('scanner-fallback');
    const torchBtn = document.getElementById('scanner-torch-btn');

    if (fallback) fallback.classList.add('hidden');
    if (overlay) overlay.classList.remove('hidden');
    if (video) video.classList.remove('hidden');
    if (torchBtn) torchBtn.classList.add('hidden');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.showFallbackUploader('Bu bağlantıda kamera API kullanılamıyor (HTTPS veya localhost gerekir). Manuel barkod veya fotoğraf yükleyebilirsin.');
      return;
    }

    if (typeof window.ZXing === 'undefined') {
      this.showFallbackUploader('Barkod okuyucu kütüphanesi çevrimdışı modda yüklenemedi. Manuel barkod veya örnek ürünleri deneyebilirsin.');
      return;
    }

    try {
      if (!this.codeReader) {
        this.codeReader = new window.ZXing.BrowserMultiFormatReader();
      }
      this.isPlaying = true;

      await this.codeReader.decodeFromConstraints(
        { video: { facingMode: { ideal: 'environment' } }, audio: false },
        'camera-stream',
        (result, err) => {
          if (result && this.isPlaying) {
            const code = result.getText ? result.getText() : result.text;
            const now = Date.now();
            if (code && (code !== this.lastBarcode || now - this.lastScanTime > 2500)) {
              this.lastBarcode = code;
              this.lastScanTime = now;
              this.isPlaying = false;
              this.handleScanResult(code);
            }
          }
          if (err && err.name && err.name !== 'NotFoundException' && err.name !== 'ChecksumException' && err.name !== 'FormatException') {
            if (err.name === 'NotAllowedError' || err.name === 'NotReadableError') {
              this.stop();
              this.showFallbackUploader('Kamera izni verilmedi. Aşağıdan fotoğraf yükleyebilir veya barkod numarasını yazabilirsin.');
            }
          }
        }
      );

      // Detect torch capability if supported on mobile browsers
      setTimeout(() => {
        try {
          const stream = video && video.srcObject;
          const track = stream && stream.getVideoTracks ? stream.getVideoTracks()[0] : null;
          this.activeTrack = track || null;
          if (track && track.getCapabilities && track.getCapabilities().torch && torchBtn) {
            torchBtn.classList.remove('hidden');
          }
        } catch (e) {}
      }, 600);
    } catch (err) {
      this.stop();
      this.showFallbackUploader('Kameraya erişilemedi. Fotoğraf seçerek, barkod yazarak veya hızlı test barkodlarıyla devam edebilirsin.');
    }
  }

  async toggleTorch() {
    if (!this.activeTrack || !this.activeTrack.applyConstraints) return;
    try {
      this.torchOn = !this.torchOn;
      await this.activeTrack.applyConstraints({ advanced: [{ torch: this.torchOn }] });
      const btn = document.getElementById('scanner-torch-btn');
      if (btn) btn.classList.toggle('active', this.torchOn);
    } catch (e) {
      if (window.app) window.app.toast('Bu cihazda flaş kontrolü desteklenmiyor.', 'warning');
    }
  }

  stop() {
    this.isPlaying = false;
    this.torchOn = false;
    this.activeTrack = null;
    if (this.codeReader) {
      try { this.codeReader.reset(); } catch (e) {}
    }
  }

  async handleScanResult(rawBarcode) {
    const barcode = String(rawBarcode || '').replace(/\s+/g, '').trim();
    if (!barcode) return;

    this.stop();

    // 1. Local database lookup
    const localMatch = this.getAllProducts().find((p) => String(p.barcode) === barcode);
    if (localMatch) {
      this.playVerdictSound(localMatch.status);
      if (window.app) window.app.showScannerResult(localMatch, 'local');
      return;
    }

    // 2. Live Open Food Facts API v2 lookup
    if (window.app) window.app.setScannerLookupState(true, barcode);
    let remoteMatch = null;
    try {
      if (window.glutenEngine && window.glutenEngine.lookupOpenFoodFacts) {
        remoteMatch = await window.glutenEngine.lookupOpenFoodFacts(barcode);
      }
    } finally {
      if (window.app) window.app.setScannerLookupState(false);
    }

    if (remoteMatch) {
      this.playVerdictSound(remoteMatch.status);
      if (window.app) window.app.showScannerResult(remoteMatch, 'openfoodfacts');
      return;
    }

    // 3. Unknown barcode -> prompt community add modal
    this.playVerdictSound('warning');
    window.currentUnknownBarcode = barcode;
    if (window.app) window.app.openAddProductModal(barcode);
  }

  showFallbackUploader(message) {
    const overlay = document.getElementById('scanner-overlay');
    const video = document.getElementById('camera-stream');
    const fallback = document.getElementById('scanner-fallback');
    const msgEl = document.getElementById('scanner-fallback-msg');
    if (overlay) overlay.classList.add('hidden');
    if (video) video.classList.add('hidden');
    if (fallback) fallback.classList.remove('hidden');
    if (msgEl && message) msgEl.textContent = message;
  }

  async decodeFromFile(inputElement) {
    if (!inputElement || !inputElement.files || !inputElement.files[0]) return;
    if (typeof window.ZXing === 'undefined') {
      if (window.app) window.app.toast('Fotoğraftan okuma için barkod motoru gerekli. Manuel giriş yapabilirsin.', 'warning');
      return;
    }

    const imgUrl = URL.createObjectURL(inputElement.files[0]);
    try {
      if (!this.codeReader) {
        this.codeReader = new window.ZXing.BrowserMultiFormatReader();
      }
      const result = await this.codeReader.decodeFromImageUrl(imgUrl);
      const code = result?.getText ? result.getText() : result?.text;
      if (code) {
        await this.handleScanResult(code);
      } else if (window.app) {
        window.app.toast('Fotoğrafta barkod bulunamadı.', 'warning');
      }
    } catch (err) {
      if (window.app) window.app.toast('Barkod net okunamadı. Daha yakından çekip tekrar dene.', 'warning');
    } finally {
      URL.revokeObjectURL(imgUrl);
      inputElement.value = '';
    }
  }

  playVerdictSound(status = 'safe') {
    if (window.store && window.store.state?.user?.soundEnabled === false) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const beep = (freq, start, dur, vol = 0.09) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.linearRampToValueAtTime(vol, now + start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      };

      if (status === 'safe') {
        beep(523.25, 0, 0.14);
        beep(659.25, 0.1, 0.14);
        beep(783.99, 0.2, 0.25);
      } else if (status === 'danger') {
        beep(311.13, 0, 0.18, 0.12);
        beep(233.08, 0.18, 0.3, 0.12);
      } else {
        beep(440, 0, 0.14);
        beep(440, 0.16, 0.18);
      }
    } catch (e) {}
  }

  playTimerDoneSound() {
    if (window.store && window.store.state?.user?.soundEnabled === false) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [0, 0.28, 0.56].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now + delay);
        gain.gain.setValueAtTime(0.1, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);
        osc.start(now + delay);
        osc.stop(now + delay + 0.24);
      });
    } catch (e) {}
  }
}

window.scanner = new Scanner();
