const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('📦 Akıllı Ev Tizen TV .wgt paketi oluşturuluyor...');

const cwd = __dirname;

// Delete old archives if exist
['akilli-ev.zip', 'akilli-ev.wgt'].forEach(f => {
    const full = path.join(cwd, f);
    if (fs.existsSync(full)) fs.unlinkSync(full);
});

// Run powershell zip command
try {
    execSync('powershell -Command "$ProgressPreference = \'SilentlyContinue\'; Compress-Archive -Path config.xml, index.html, app.css, app.js, icon.png -DestinationPath akilli-ev.zip -Force"', { cwd });
    fs.renameSync(path.join(cwd, 'akilli-ev.zip'), path.join(cwd, 'akilli-ev.wgt'));
    const stats = fs.statSync(path.join(cwd, 'akilli-ev.wgt'));
    console.log(`✅ Başarılı! akilli-ev.wgt oluşturuldu (${(stats.size / 1024).toFixed(2)} KB)`);
} catch (err) {
    console.error('Hata:', err.message);
}
