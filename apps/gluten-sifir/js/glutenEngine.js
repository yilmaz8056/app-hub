(function (root) {
  'use strict';

  function getDataRef() {
    if (typeof window !== 'undefined' && window.GLUTEN_DICTIONARY) {
      return {
        SAFE_COMPOUND_EXCLUSIONS: window.SAFE_COMPOUND_EXCLUSIONS || [],
        GLUTEN_DICTIONARY: window.GLUTEN_DICTIONARY || [],
        ALLERGEN_DICTIONARIES: window.ALLERGEN_DICTIONARIES || {}
      };
    }
    if (typeof require === 'function') {
      try {
        return require('./mockData.js');
      } catch (e) {
        return { SAFE_COMPOUND_EXCLUSIONS: [], GLUTEN_DICTIONARY: [], ALLERGEN_DICTIONARIES: {} };
      }
    }
    return { SAFE_COMPOUND_EXCLUSIONS: [], GLUTEN_DICTIONARY: [], ALLERGEN_DICTIONARIES: {} };
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeTr(str) {
    if (!str) return '';
    return String(str).toLocaleLowerCase('tr-TR');
  }

  function foldAscii(str) {
    return normalizeTr(str)
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/â/g, 'a')
      .replace(/î/g, 'i')
      .replace(/û/g, 'u');
  }

  function isWordChar(ch) {
    if (!ch) return false;
    return /[\p{L}\p{N}]/u.test(ch);
  }

  function findTermSpans(text, term) {
    const spans = [];
    const normText = normalizeTr(text);
    const normTerm = normalizeTr(term);
    if (!normTerm) return spans;

    // 1. Direct Turkish-normalized search
    const searchPasses = [normText];
    const foldedText = foldAscii(text);
    const foldedTerm = foldAscii(term);
    if (foldedTerm !== normTerm && foldedText.length === normText.length) {
      searchPasses.push(foldedText);
    }

    const seenStarts = new Set();
    searchPasses.forEach((haystack, passIdx) => {
      const needle = passIdx === 0 ? normTerm : foldedTerm;
      if (haystack.length !== text.length) return;
      let idx = 0;
      while ((idx = haystack.indexOf(needle, idx)) !== -1) {
        const before = idx > 0 ? haystack[idx - 1] : '';
        const after = idx + needle.length < haystack.length ? haystack[idx + needle.length] : '';
        const validStart = !isWordChar(before);
        const validEnd = !isWordChar(after);
        if (validStart && validEnd && !seenStarts.has(idx)) {
          seenStarts.add(idx);
          spans.push({ start: idx, end: idx + needle.length });
        }
        idx += 1;
      }
    });

    return spans;
  }

  function overlapsAny(span, existing) {
    for (let i = 0; i < existing.length; i++) {
      if (span.start < existing[i].end && span.end > existing[i].start) {
        return true;
      }
    }
    return false;
  }

  function analyzeIngredients(rawText, profileType = 'colyak', extraAllergens = []) {
    const text = String(rawText || '').trim();
    if (!text) {
      return {
        score: 0,
        verdict: 'warning',
        verdictLabel: 'Metin Boş',
        summary: 'Analiz edilecek içindekiler metni girilmedi.',
        findings: [],
        allergenAlerts: [],
        certifiedSafeDetected: false,
        crossContaminationDetected: false,
        highlightedHtml: ''
      };
    }

    const data = getDataRef();
    const exclusions = [...data.SAFE_COMPOUND_EXCLUSIONS].sort((a, b) => b.term.length - a.term.length);
    const dictionary = [...data.GLUTEN_DICTIONARY].sort((a, b) => b.term.length - a.term.length);
    const allergenDict = data.ALLERGEN_DICTIONARIES || {};

    const claimedSpans = [];
    const findingsMap = new Map();
    let certifiedSafeDetected = false;
    let crossContaminationDetected = false;
    let hasDanger = false;
    let hasWarning = false;
    let penalty = 0;

    // Pass 1: Mask SAFE compound exclusions first (prevents karabuğday->buğday, glutensiz->gluten, mısır nişastası->nişasta)
    exclusions.forEach((entry) => {
      const spans = findTermSpans(text, entry.term);
      spans.forEach((sp) => {
        if (!overlapsAny(sp, claimedSpans)) {
          claimedSpans.push({
            start: sp.start,
            end: sp.end,
            level: 'safe',
            term: entry.term,
            note: entry.note,
            category: 'Güvenli Bileşik'
          });
          const key = `safe:${normalizeTr(entry.term)}`;
          if (!findingsMap.has(key)) {
            findingsMap.set(key, {
              term: text.slice(sp.start, sp.end),
              canonical: entry.term,
              level: 'safe',
              category: 'Güvenli Bileşik',
              note: entry.note
            });
          }
          const tLow = normalizeTr(entry.term);
          if (tLow.includes('glutensiz') || tLow.includes('gluten içermez') || tLow.includes('gluten icermez') || tLow.includes('gluten free') || tLow.includes('gluten-free')) {
            certifiedSafeDetected = true;
          }
        }
      });
    });

    // Pass 2: Scan remaining uncovered text with GLUTEN_DICTIONARY (danger -> warning -> safe priority on same length)
    const levelRank = { danger: 0, warning: 1, safe: 2 };
    dictionary.sort((a, b) => {
      if (b.term.length !== a.term.length) return b.term.length - a.term.length;
      return (levelRank[a.level] ?? 9) - (levelRank[b.level] ?? 9);
    });

    dictionary.forEach((entry) => {
      const spans = findTermSpans(text, entry.term);
      spans.forEach((sp) => {
        if (!overlapsAny(sp, claimedSpans)) {
          claimedSpans.push({
            start: sp.start,
            end: sp.end,
            level: entry.level,
            term: entry.term,
            note: entry.note,
            category: entry.category || 'İçerik'
          });
          const key = `${entry.level}:${normalizeTr(entry.term)}`;
          if (!findingsMap.has(key)) {
            findingsMap.set(key, {
              term: text.slice(sp.start, sp.end),
              canonical: entry.term,
              level: entry.level,
              category: entry.category || 'İçerik',
              note: entry.note
            });
          }
        }
      });
    });

    // Calculate penalties and risk flags from non-allergen findings
    const findings = Array.from(findingsMap.values());
    let dangerCount = 0;
    let traceWarningCount = 0;
    let additiveWarningCount = 0;

    findings.forEach((f) => {
      if (f.level === 'danger') {
        hasDanger = true;
        dangerCount++;
      } else if (f.level === 'warning') {
        hasWarning = true;
        if (f.category === 'Çapraz Bulaş') {
          crossContaminationDetected = true;
          traceWarningCount++;
        } else if (f.canonical === 'yulaf' || f.canonical === 'yulaf ezmesi' || f.canonical === 'yulaf unu' || f.canonical === 'oats') {
          crossContaminationDetected = true;
          traceWarningCount++;
        } else {
          additiveWarningCount++;
        }
      }
    });

    // Pass 3: Check user's extra allergens (even inside safe compounds, e.g., glutensiz yulaf when user is oat-sensitive!)
    const allergenAlerts = [];
    const activeAllergens = Array.isArray(extraAllergens) ? extraAllergens : [];
    const allergenHighlightSpans = [];

    activeAllergens.forEach((allergenKey) => {
      const dict = allergenDict[allergenKey];
      if (!dict) return;
      const matchedTerms = [];
      const sortedTerms = [...dict.terms].sort((a, b) => b.length - a.length);
      sortedTerms.forEach((term) => {
        const spans = findTermSpans(text, term);
        spans.forEach((sp) => {
          const slice = text.slice(sp.start, sp.end);
          if (!matchedTerms.some((m) => normalizeTr(m) === normalizeTr(slice))) {
            matchedTerms.push(slice);
          }
          allergenHighlightSpans.push({
            start: sp.start,
            end: sp.end,
            level: 'allergen',
            term: slice,
            note: `Kişisel alerjen uyarısı: ${dict.label}`
          });
        });
      });

      if (matchedTerms.length > 0) {
        allergenAlerts.push({
          key: allergenKey,
          label: dict.label,
          icon: dict.icon || 'ph-warning',
          terms: matchedTerms
        });
      }
    });

    // Score calculation tuned by sensitivity profile
    let score = 100;
    if (dangerCount > 0) {
      score -= 68 + Math.min(dangerCount - 1, 3) * 10;
    }

    if (traceWarningCount > 0) {
      if (profileType === 'colyak') {
        score -= 48 + Math.min(traceWarningCount - 1, 2) * 8;
      } else if (profileType === 'hassasiyet') {
        score -= 28 + Math.min(traceWarningCount - 1, 2) * 6;
      } else {
        score -= 15 + Math.min(traceWarningCount - 1, 2) * 4;
      }
    }

    if (additiveWarningCount > 0) {
      const perAdditive = profileType === 'colyak' ? 10 : profileType === 'hassasiyet' ? 7 : 4;
      score -= Math.min(additiveWarningCount * perAdditive, 30);
    }

    if (allergenAlerts.length > 0) {
      score -= Math.min(allergenAlerts.length * 10, 20);
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    // Determine verdict
    let verdict = 'safe';
    let verdictLabel = 'Güvenli Görünüyor';
    let summary = 'Bilinen bir gluten kaynağı veya çapraz bulaş uyarısı tespit edilmedi.';

    if (hasDanger) {
      verdict = 'danger';
      verdictLabel = 'Gluten İçerir!';
      summary = `${dangerCount} adet kesin gluten kaynağı tespit edildi. Tüketilmesi önerilmez.`;
      if (score > 30) score = 25;
    } else if (profileType === 'colyak' && crossContaminationDetected) {
      verdict = 'danger';
      verdictLabel = 'Çölyak İçin Riskli!';
      summary = 'Çölyak profiliniz nedeniyle çapraz bulaş / sertifikasız yulaf uyarısı yüksek risk olarak işaretlendi.';
      if (score > 52) score = 48;
    } else if (hasWarning || allergenAlerts.length > 0 || score < 80) {
      verdict = 'warning';
      if (crossContaminationDetected) {
        verdictLabel = 'Dikkat — Çapraz Bulaş';
        summary = 'Ana içerikte kesin gluten yok ancak eser miktarda bulaş veya sertifikasız tahıl uyarısı var.';
      } else if (allergenAlerts.length > 0 && !hasWarning) {
        verdictLabel = 'Alerjen Uyarısı';
        summary = `Gluten açısından temiz görünüyor ancak kişisel alerjenleriniz (${allergenAlerts.map((a) => a.label).join(', ')}) bulundu.`;
      } else {
        verdictLabel = 'Dikkat — Kaynak Sorun';
        summary = `${additiveWarningCount} adet belirsiz kaynaklı katkı veya nişasta tespit edildi. Üreticiye teyit önerilir.`;
      }
    } else if (certifiedSafeDetected) {
      verdict = 'safe';
      verdictLabel = 'Glutensiz & Güvenli';
      summary = 'Glutensiz beyanı ve güvenli içerikler tespit edildi. Güvenle tüketebilirsiniz.';
    }

    // Build safely escaped highlighted HTML
    const renderSpans = [...claimedSpans];
    // Add allergen highlight only where not already danger/warning
    allergenHighlightSpans.forEach((asp) => {
      const conflict = renderSpans.find((rs) => asp.start < rs.end && asp.end > rs.start);
      if (!conflict) {
        renderSpans.push(asp);
      } else if (conflict.level === 'safe') {
        // Override safe highlight if user personally has an allergy to it (e.g., glutensiz yulaf)
        conflict.level = 'allergen';
        conflict.note = asp.note;
      }
    });

    renderSpans.sort((a, b) => a.start - b.start);
    let cursor = 0;
    let highlightedHtml = '';
    renderSpans.forEach((sp) => {
      if (sp.start < cursor) return;
      highlightedHtml += escapeHtml(text.slice(cursor, sp.start));
      const cls = `hl-${sp.level}`;
      highlightedHtml += `<mark class="${cls}" title="${escapeHtml(sp.note || '')}">${escapeHtml(text.slice(sp.start, sp.end))}</mark>`;
      cursor = sp.end;
    });
    highlightedHtml += escapeHtml(text.slice(cursor));

    // Sort findings by severity
    findings.sort((a, b) => (levelRank[a.level] ?? 9) - (levelRank[b.level] ?? 9));

    return {
      score,
      verdict,
      verdictLabel,
      summary,
      findings,
      allergenAlerts,
      certifiedSafeDetected,
      crossContaminationDetected,
      highlightedHtml
    };
  }

  async function lookupOpenFoodFacts(barcode) {
    const clean = String(barcode || '').trim();
    if (!clean) return null;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(clean)}.json`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) return null;
      const json = await res.json();
      if (!json || json.status !== 1 || !json.product) return null;

      const p = json.product;
      const name = p.product_name_tr || p.product_name || p.generic_name || 'Bilinmeyen Ürün';
      const brand = (p.brands || '').split(',')[0].trim() || 'Bilinmeyen Marka';
      const ingredients = p.ingredients_text_tr || p.ingredients_text || '';
      const labels = (p.labels || '').toLowerCase();
      const isCertifiedGF = labels.includes('gluten-free') || labels.includes('no-gluten') || labels.includes('glutensiz');

      const analysis = ingredients
        ? analyzeIngredients(ingredients, 'colyak', [])
        : {
          score: isCertifiedGF ? 92 : 50,
          verdict: isCertifiedGF ? 'safe' : 'warning',
          summary: isCertifiedGF
            ? 'Open Food Facts kaydında glutensiz etiketi bulunuyor.'
            : 'İçindekiler bilgisi eksik — lütfen ambalaj etiketini fotoğraf veya metin ile analiz edin.'
        };

      return {
        id: `off-${clean}`,
        barcode: clean,
        name,
        brand,
        category: 'diğer',
        status: analysis.verdict,
        certification: isCertifiedGF ? 'Open Food Facts: Glutensiz Beyanı' : null,
        ingredients,
        allergens: [],
        description: analysis.summary,
        source: 'openfoodfacts'
      };
    } catch (e) {
      clearTimeout(timer);
      return null;
    }
  }

  function matchRecipesByIngredients(selectedIngredients, recipes) {
    const picked = (selectedIngredients || []).map((i) => foldAscii(i).trim()).filter(Boolean);
    if (picked.length === 0) return [];

    return (recipes || []).map((r) => {
      const ingNames = (r.ingredients || []).map((ing) => (typeof ing === 'string' ? ing : ing.item));
      const matchedItems = [];
      const missingItems = [];

      ingNames.forEach((rawName) => {
        const folded = foldAscii(rawName);
        const isMatch = picked.some((p) => folded.includes(p) || p.includes(folded));
        if (isMatch) matchedItems.push(rawName);
        else missingItems.push(rawName);
      });

      const matchPercent = ingNames.length > 0 ? Math.round((matchedItems.length / ingNames.length) * 100) : 0;
      return {
        recipe: r,
        matchPercent,
        matchedItems,
        missingItems
      };
    })
      .filter((x) => x.matchedItems.length > 0)
      .sort((a, b) => b.matchPercent - a.matchPercent || b.matchedItems.length - a.matchedItems.length);
  }

  function synthesizeChefRecipe(selectedIngredients, profileType = 'colyak') {
    const clean = (selectedIngredients || []).map((s) => String(s).trim()).filter(Boolean);
    const list = clean.length > 0 ? clean : ['Yumurta', 'Kabak', 'Zeytinyağı'];

    const classify = (item) => {
      const f = foldAscii(item);
      if (/(tavuk|kiyma|et|somon|balik|yumurta|nohut|mercimek|ton)/.test(f)) return 'protein';
      if (/(pirinc|kinoa|patates|karabugday|un|misir|nisasta)/.test(f)) return 'carb';
      if (/(muz|nar|elma|kakao|tahin|pekmez|badem|ceviz|sut)/.test(f)) return 'sweet';
      return 'veg';
    };

    const buckets = { protein: [], carb: [], sweet: [], veg: [] };
    list.forEach((i) => buckets[classify(i)].push(i));

    const isSweet = buckets.sweet.length >= 2 && buckets.protein.length === 0;
    let name = '';
    let category = isSweet ? 'tatlı' : 'ana_yemek';
    let steps = [];
    let prepMinutes = isSweet ? 25 : 22;
    let calories = isSweet ? 245 : 340;
    let protein = isSweet ? 7 : 22;
    let carbs = isSweet ? 32 : 28;
    let fat = isSweet ? 11 : 14;

    if (isSweet) {
      const main = buckets.sweet[0];
      name = `Pratik Glutensiz ${main} Kasesi / Kurabiyesi`;
      steps = [
        { text: `${buckets.sweet.join(', ')} malzemelerini derin bir kapta homojen kıvam alana kadar karıştır.`, timerMinutes: 3 },
        { text: 'Kıvam gerekirse 1–2 yemek kaşığı su veya pirinç/badem unu ekleyerek şekil ver.', timerMinutes: 2 },
        { text: '180°C önceden ısıtılmış fırında veya yağlı kağıtlı tavada hafif kızarana kadar pişir.', timerMinutes: 16 },
        { text: 'Ilındıktan sonra üzerine tarçın veya meyve ekleyerek servis et.', timerMinutes: 0 }
      ];
    } else if (buckets.protein.length > 0) {
      const mainP = buckets.protein[0];
      const side = buckets.carb[0] || buckets.veg[0] || 'Mevsim Sebzeli';
      name = `Şefin Glutensiz ${mainP} & ${side} Tavası`;
      steps = [
        { text: `${list.join(', ')} malzemelerini yıkayıp eşit lokmalık parçalar halinde hazırla.`, timerMinutes: 5 },
        { text: 'Geniş bir tavada zeytinyağını ısıt; önce protein kaynağını mühürle.', timerMinutes: 6 },
        { text: 'Kalan sebze/tahıl malzemelerini ve doğal tek içerikli baharatlarını (tuz, karabiber, kekik) ekle.', timerMinutes: 10 },
        { text: 'Kısık ateşte 2 dakika dinlendirip limon suyuyla sıcak servis et.', timerMinutes: 2 }
      ];
      calories = 365;
      protein = 28;
    } else {
      name = `Akdeniz Usulü Glutensiz ${list[0]} Sote`;
      steps = [
        { text: 'Tüm malzemeleri doğra ve tavaya 2 yemek kaşığı zeytinyağı ekle.', timerMinutes: 4 },
        { text: 'Orta-yüksek ateşte diri kalacak şekilde sotele.', timerMinutes: 9 },
        { text: 'Deniz tuzu, sarımsak ve taze otlarla tatlandırıp servis et.', timerMinutes: 2 }
      ];
      calories = 260;
      protein = 8;
    }

    const ingredients = list.map((item) => ({
      amount: 1,
      unit: 'porsiyon',
      item: item.toLocaleLowerCase('tr-TR'),
      group: 'Buzdolabı'
    }));
    if (!list.some((x) => foldAscii(x).includes('zeytinyag'))) {
      ingredients.push({ amount: 1.5, unit: 'yk', item: 'zeytinyağı', group: 'Temel' });
    }
    ingredients.push({ amount: 1, unit: 'çk', item: 'deniz tuzu & kekik', group: 'Baharat' });

    const profileNote = profileType === 'colyak'
      ? 'Çölyak güvenliği için tek içerikli doğal baharatlar kullan ve temiz kesme tahtasında hazırla.'
      : 'Lezzeti artırmak için servis öncesi 1 tatlı kaşığı taze limon suyu gezdir.';

    return {
      id: `ai-${Date.now()}`,
      name,
      category,
      prep_time: `${prepMinutes} dk`,
      prep_minutes: prepMinutes,
      difficulty: 'Kolay',
      calories,
      serving: 2,
      protein,
      carbs,
      fat,
      tags: ['buzdolabı şefi', 'doğal gf', 'pratik'],
      chefTip: profileNote,
      ingredients,
      steps,
      isAiGenerated: true
    };
  }

  async function callGemini(apiKey, bodyPayload) {
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    let lastErr = null;
    for (const model of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload)
        });
        const data = await res.json();
        if (data.error) {
          lastErr = new Error(data.error.message || 'Gemini API hatası');
          if (res.status === 404 || String(lastErr.message).toLowerCase().includes('not found')) {
            continue;
          }
          throw lastErr;
        }
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        return { text, model };
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('Gemini servisine ulaşılamadı');
  }

  function extractJsonBlock(raw) {
    if (!raw) return null;
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced ? fenced[1].trim() : raw.trim();
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start === -1 || end === -1) return null;
    try {
      return JSON.parse(candidate.slice(start, end + 1));
    } catch (e) {
      return null;
    }
  }

  async function analyzeWithGeminiVision(apiKey, base64Image, mimeType, profileType = 'colyak', extraAllergens = []) {
    const prompt = `Sen çölyak ve gıda alerjisi konusunda uzman bir diyetisyensin.
Görseldeki ürünün "İçindekiler" ve alerjen uyarı bölümünü dikkatle oku.
Kullanıcı profili: ${profileType}. Ek alerjenler: ${(extraAllergens || []).join(', ') || 'yok'}.
Sadece aşağıdaki JSON formatında yanıt ver:
{
  "extractedText": "etiketten okunan tam Türkçe metin",
  "verdict": "safe" | "warning" | "danger",
  "score": 0-100,
  "summary": "kısa Türkçe özet",
  "risks": ["varsa tespit edilen riskler"],
  "safeNotes": ["varsa güvenli içerik notları"]
}`;

    const { text, model } = await callGemini(apiKey, {
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: mimeType || 'image/jpeg', data: base64Image } }
        ]
      }]
    });

    const parsed = extractJsonBlock(text);
    if (!parsed || !parsed.extractedText) {
      throw new Error('Etiket metni okunamadı. Daha net ve aydınlık bir fotoğraf deneyin.');
    }

    // Double-check extracted text with deterministic medical rules!
    const localCheck = analyzeIngredients(parsed.extractedText, profileType, extraAllergens);
    const rank = { danger: 0, warning: 1, safe: 2 };
    const finalVerdict = (rank[localCheck.verdict] < rank[parsed.verdict]) ? localCheck.verdict : (parsed.verdict || localCheck.verdict);
    const finalScore = Math.min(localCheck.score, typeof parsed.score === 'number' ? parsed.score : localCheck.score);

    return {
      ...localCheck,
      verdict: finalVerdict,
      score: finalScore,
      summary: parsed.summary || localCheck.summary,
      aiRisks: Array.isArray(parsed.risks) ? parsed.risks : [],
      aiSafeNotes: Array.isArray(parsed.safeNotes) ? parsed.safeNotes : [],
      extractedText: parsed.extractedText,
      modelUsed: model,
      poweredBy: 'Gemini Vision + Çölyak Kural Motoru'
    };
  }

  async function generateRecipeWithGemini(apiKey, ingredients, profileType = 'colyak', extraAllergens = []) {
    const prompt = `Aşağıdaki malzemelerle %100 glutensiz, lezzetli ve pratik bir Türkçe tarif üret.
Malzemeler: ${(ingredients || []).join(', ')}.
Kullanıcı profili: ${profileType}. Kaçınılacak ek alerjenler: ${(extraAllergens || []).join(', ') || 'yok'}.
Sadece aşağıdaki JSON formatında yanıt ver:
{
  "name": "Tarif Adı",
  "category": "kahvaltı|çorba|ana_yemek|ekmek_atistirmalik|tatlı|salata_meze",
  "prep_time": "25 dk",
  "prep_minutes": 25,
  "difficulty": "Kolay",
  "calories": 320,
  "serving": 2,
  "protein": 20,
  "carbs": 25,
  "fat": 12,
  "chefTip": "çapraz bulaşmaya karşı kısa ipucu",
  "ingredients": [{"amount": 1, "unit": "adet", "item": "malzeme", "group": "Ana"}],
  "steps": [{"text": "adım açıklaması", "timerMinutes": 5}]
}`;

    const { text } = await callGemini(apiKey, { contents: [{ parts: [{ text: prompt }] }] });
    const parsed = extractJsonBlock(text);
    if (!parsed || !parsed.name) throw new Error('AI tarifi oluşturulamadı.');
    return {
      ...parsed,
      id: `ai-${Date.now()}`,
      tags: ['gemini ai', 'doğal gf'],
      isAiGenerated: true
    };
  }

  async function testGeminiConnection(apiKey) {
    if (!apiKey) return { ok: false, message: 'API anahtarı boş.' };
    try {
      const { model } = await callGemini(apiKey, {
        contents: [{ parts: [{ text: 'Sadece OK yaz.' }] }]
      });
      return { ok: true, message: `Bağlantı başarılı (${model}).` };
    } catch (e) {
      return { ok: false, message: e.message || 'Bağlantı başarısız.' };
    }
  }

  function getVisualArtwork(type, item = {}) {
    const cat = normalizeTr(item.category || item.type || 'genel');
    const palettes = {
      'kahvaltı': { a: '#FEF3C7', b: '#FDE68A', accent: '#B45309', icon: 'sun' },
      'çorba': { a: '#FFEDD5', b: '#FDBA74', accent: '#C2410C', icon: 'bowl' },
      'ana_yemek': { a: '#D1FAE5', b: '#A7F3D0', accent: '#047857', icon: 'plate' },
      'ekmek_atistirmalik': { a: '#FEF9C3', b: '#E9D5FF', accent: '#7E22CE', icon: 'bread' },
      'tatlı': { a: '#FCE7F3', b: '#FBCFE8', accent: '#BE185D', icon: 'cake' },
      'salata_meze': { a: '#DCFCE7', b: '#BBF7D0', accent: '#15803D', icon: 'leaf' },
      '100% gf': { a: '#D1FAE5', b: '#6EE7B7', accent: '#065F46', icon: 'shield' },
      'ayrı hazırlık': { a: '#E0F2FE', b: '#BAE6FD', accent: '#0369A1', icon: 'pin' },
      'seçenek sunar': { a: '#FEF3C7', b: '#FDE68A', accent: '#B45309', icon: 'pin' },
      'genel': { a: '#E6F4EF', b: '#CCFBF1', accent: '#0D7A5F', icon: 'leaf' }
    };
    const p = palettes[cat] || palettes.genel;
    const label = type === 'place'
      ? (item.type === '100% GF' ? '%100 GF' : item.city || 'Mekan')
      : (item.category ? item.category.replace('_', ' ') : 'Tarif');

    const glyphs = {
      sun: `<circle cx="96" cy="54" r="22" fill="${p.accent}" opacity="0.2"/><circle cx="96" cy="54" r="13" fill="${p.accent}" opacity="0.82"/><path d="M58 92 Q96 66 134 92" fill="none" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" opacity="0.45"/>`,
      bowl: `<path d="M58 58 H134 A38 34 0 0 1 58 58 Z" fill="${p.accent}" opacity="0.78"/><path d="M80 42 Q84 32 80 26 M96 42 Q100 30 96 24 M112 42 Q116 32 112 26" stroke="${p.accent}" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.5"/>`,
      plate: `<circle cx="96" cy="58" r="30" fill="#fff" opacity="0.65"/><circle cx="96" cy="58" r="22" fill="${p.accent}" opacity="0.2"/><path d="M86 58 Q96 40 108 58 Q96 74 86 58 Z" fill="${p.accent}" opacity="0.8"/>`,
      bread: `<rect x="64" y="42" width="64" height="36" rx="18" fill="${p.accent}" opacity="0.72"/><line x1="80" y1="50" x2="88" y2="62" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.75"/><line x1="96" y1="48" x2="104" y2="62" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.75"/>`,
      cake: `<rect x="68" y="48" width="56" height="34" rx="8" fill="${p.accent}" opacity="0.76"/><path d="M68 58 Q82 68 96 58 Q110 68 124 58" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/><circle cx="96" cy="40" r="7" fill="${p.accent}"/>`,
      leaf: `<path d="M72 80 Q72 34 120 34 Q120 82 72 80 Z" fill="${p.accent}" opacity="0.75"/><line x1="74" y1="78" x2="108" y2="44" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`,
      shield: `<path d="M96 22 L124 34 C124 62 114 82 96 94 C78 82 68 62 68 34 Z" fill="${p.accent}" opacity="0.82"/><path d="M85 57 L93 65 L110 46" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
      pin: `<path d="M96 26 C78 26 68 39 68 53 C68 72 96 94 96 94 C96 94 124 72 124 53 C124 39 114 26 96 26 Z" fill="${p.accent}" opacity="0.8"/><circle cx="96" cy="52" r="10" fill="#fff" opacity="0.9"/>`
    };

    return {
      bgStyle: `linear-gradient(135deg, ${p.a} 0%, ${p.b} 100%)`,
      svgMarkup: `<svg viewBox="0 0 192 116" class="art-svg" aria-hidden="true"><circle cx="24" cy="18" r="34" fill="#fff" opacity="0.28"/><circle cx="174" cy="100" r="38" fill="${p.accent}" opacity="0.1"/>${glyphs[p.icon] || glyphs.leaf}</svg>`,
      badgeText: label
    };
  }

  function renderGaugeSvg(score, verdict) {
    const safeScore = Math.max(0, Math.min(100, Math.round(score || 0)));
    const r = 42;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - safeScore / 100);
    const color = verdict === 'safe' ? '#0D7A5F' : verdict === 'danger' ? '#DC2626' : '#D97706';
    return `<svg class="gauge-svg" viewBox="0 0 110 110" aria-label="Güvenlik skoru ${safeScore}/100">
      <circle cx="55" cy="55" r="${r}" fill="none" stroke="currentColor" stroke-opacity="0.1" stroke-width="9"/>
      <circle cx="55" cy="55" r="${r}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
        transform="rotate(-90 55 55)"/>
      <text x="55" y="54" text-anchor="middle" fill="${color}" font-size="24" font-weight="800" font-family="JetBrains Mono, monospace">${safeScore}</text>
      <text x="55" y="70" text-anchor="middle" fill="currentColor" opacity="0.55" font-size="10" font-weight="600">/ 100</text>
    </svg>`;
  }

  const engine = {
    escapeHtml,
    normalizeTr,
    foldAscii,
    analyzeIngredients,
    lookupOpenFoodFacts,
    matchRecipesByIngredients,
    synthesizeChefRecipe,
    analyzeWithGeminiVision,
    generateRecipeWithGemini,
    testGeminiConnection,
    getVisualArtwork,
    renderGaugeSvg
  };

  root.glutenEngine = engine;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = engine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
