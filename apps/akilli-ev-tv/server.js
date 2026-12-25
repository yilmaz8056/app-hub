const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ogg': 'audio/ogg',
    '.mp3': 'audio/mpeg',
    '.webm': 'video/webm',
    '.mp4': 'video/mp4',
    '.json': 'application/json'
};

// CACHED FINANCE DATA
let financeCache = null;
let lastFinanceFetch = 0;

async function fetchLiveFinanceData() {
    const now = Date.now();
    if (financeCache && (now - lastFinanceFetch < 25000)) {
        return financeCache;
    }

    const data = {
        usd: { price: 34.30, change: 0.12 },
        eur: { price: 37.18, change: -0.05 },
        gold_gram: { price: 3020, change: 0.35 },
        bist100: { price: 9410.50, change: 1.15 },
        btc: { price: 91500, change: 2.45 },
        eth: { price: 3190, change: 1.20 },
        brent: { price: 73.50, change: -0.45 },
        silver_ons: { price: 31.60, change: 0.75 },
        updated_at: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };

    try {
        // Crypto from Binance
        try {
            const cryptoRes = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbols=[%22BTCUSDT%22,%22ETHUSDT%22]');
            if (cryptoRes.ok) {
                const cryptoJson = await cryptoRes.json();
                cryptoJson.forEach(item => {
                    if (item.symbol === 'BTCUSDT') {
                        data.btc.price = Math.round(parseFloat(item.lastPrice));
                        data.btc.change = parseFloat(parseFloat(item.priceChangePercent).toFixed(2));
                    } else if (item.symbol === 'ETHUSDT') {
                        data.eth.price = Math.round(parseFloat(item.lastPrice));
                        data.eth.change = parseFloat(parseFloat(item.priceChangePercent).toFixed(2));
                    }
                });
            }
        } catch (e) {}

        // Forex, BIST100, Gold, Oil from Yahoo Finance
        const symbols = [
            { key: 'usd', sym: 'USDTRY=X' },
            { key: 'eur', sym: 'EURTRY=X' },
            { key: 'bist100', sym: 'XU100.IS' },
            { key: 'gold_ons', sym: 'GC=F' },
            { key: 'brent', sym: 'BZ=F' },
            { key: 'silver_ons', sym: 'SI=F' }
        ];

        for (const item of symbols) {
            try {
                const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(item.sym)}?interval=1d&range=1d`;
                const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
                if (res.ok) {
                    const json = await res.json();
                    const meta = json.chart?.result?.[0]?.meta;
                    if (meta && meta.regularMarketPrice) {
                        const price = meta.regularMarketPrice;
                        const prev = meta.chartPreviousClose || meta.previousClose || price;
                        const change = prev ? parseFloat((((price - prev) / prev) * 100).toFixed(2)) : 0;

                        if (item.key === 'usd') {
                            data.usd.price = parseFloat(price.toFixed(2));
                            data.usd.change = change;
                        } else if (item.key === 'eur') {
                            data.eur.price = parseFloat(price.toFixed(2));
                            data.eur.change = change;
                        } else if (item.key === 'bist100') {
                            data.bist100.price = parseFloat(price.toFixed(2));
                            data.bist100.change = change;
                        } else if (item.key === 'brent') {
                            data.brent.price = parseFloat(price.toFixed(2));
                            data.brent.change = change;
                        } else if (item.key === 'silver_ons') {
                            data.silver_ons.price = parseFloat(price.toFixed(2));
                            data.silver_ons.change = change;
                        } else if (item.key === 'gold_ons') {
                            const usdRate = data.usd.price || 34.30;
                            data.gold_gram.price = Math.round((price * usdRate) / 31.1034768);
                            data.gold_gram.change = change;
                        }
                    }
                }
            } catch (err) {}
        }

        financeCache = data;
        lastFinanceFetch = Date.now();
        return data;
    } catch (globalErr) {
        return financeCache || data;
    }
}

// CACHED FOOTBALL DATA (60-second TTL)
let footballCache = null;
let lastFootballFetch = 0;

async function fetchLiveFootballData() {
    const now = Date.now();
    if (footballCache && (now - lastFootballFetch < 60000)) {
        return footballCache;
    }

    try {
        const scoreboardUrl = 'https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/scoreboard';
        const standingsUrl = 'https://site.api.espn.com/apis/v2/sports/soccer/tur.1/standings';

        const [scRes, stRes] = await Promise.all([fetch(scoreboardUrl), fetch(standingsUrl)]);
        const scData = await scRes.json();
        const stData = await stRes.json();

        // Tüm maçları al (sınırlandırma yok)
        const matches = (scData.events || []).map(ev => {
            const comp = ev.competitions[0];
            const home = comp.competitors.find(c => c.homeAway === 'home');
            const away = comp.competitors.find(c => c.homeAway === 'away');
            return {
                name: ev.name,
                home: home.team.displayName,
                homeScore: home.score || '0',
                away: away.team.displayName,
                awayScore: away.score || '0',
                status: ev.status.type.shortDetail,
                isLive: ev.status.type.state === 'in',
                date: ev.date
            };
        });

        // Tüm Süper Lig takımlarını al (sınırlandırma yok - 19/20 takımın tümü)
        const standings = (stData.children?.[0]?.standings?.entries || []).map((entry, idx) => {
            const team = entry.team.displayName;
            const pts = entry.stats.find(s => s.name === 'points')?.value || 0;
            const played = entry.stats.find(s => s.name === 'gamesPlayed')?.value || 0;
            const gd = entry.stats.find(s => s.name === 'pointDifferential')?.value || 0;
            return { rank: idx + 1, name: team, played, gd, pts };
        });

        const result = {
            league: 'Trendyol Süper Lig',
            matches,
            standings,
            updated_at: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        };

        footballCache = result;
        lastFootballFetch = Date.now();
        return result;
    } catch (err) {
        console.error('Football fetch error:', err.message);
        return footballCache || {
            league: 'Trendyol Süper Lig',
            matches: [],
            standings: [],
            updated_at: 'Bağlantı bekleniyor'
        };
    }
}

const server = http.createServer(async (req, res) => {
    let reqPath = req.url.split('?')[0];

    // API ENDPOINT: LIVE FINANCE DATA
    if (reqPath === '/api/finance') {
        const liveData = await fetchLiveFinanceData();
        res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-cache'
        });
        res.end(JSON.stringify(liveData));
        return;
    }

    // API ENDPOINT: LIVE FOOTBALL DATA
    if (reqPath === '/api/football') {
        const footData = await fetchLiveFootballData();
        res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-cache'
        });
        res.end(JSON.stringify(footData));
        return;
    }

    if (reqPath === '/' || reqPath === '') {
        reqPath = '/index.html';
    }

    const filePath = path.join(PUBLIC_DIR, reqPath);

    if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        res.end('Access Denied');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Dosya bulunamadi: ' + reqPath);
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const totalSize = stats.size;
        const range = req.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            let start = parseInt(parts[0], 10);
            let end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;

            if (isNaN(start)) {
                start = Math.max(0, totalSize - (parseInt(parts[1], 10) || 0));
                end = totalSize - 1;
            }

            if (start >= totalSize || end >= totalSize || start < 0) {
                res.writeHead(416, {
                    'Content-Range': `bytes */${totalSize}`
                });
                return res.end();
            }

            const chunksize = (end - start) + 1;
            const fileStream = fs.createReadStream(filePath, { start, end });
            res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${totalSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': contentType,
                'Access-Control-Allow-Origin': '*'
            });
            fileStream.pipe(res);
        } else {
            res.writeHead(200, {
                'Content-Length': totalSize,
                'Accept-Ranges': 'bytes',
                'Content-Type': contentType,
                'Access-Control-Allow-Origin': '*'
            });
            fs.createReadStream(filePath).pipe(res);
        }
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`  Akilli Ev Web Sunucusu Calisiyor!`);
    console.log(`  Canli Finans API: http://192.168.1.150:${PORT}/api/finance`);
    console.log(`  Canli Futbol API: http://192.168.1.150:${PORT}/api/football`);
    console.log(`  TV URL: http://192.168.1.150:${PORT}`);
    console.log(`====================================================`);
});
