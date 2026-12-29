// ==========================================
// 状態管理
// ==========================================
let currentQuestionIndex = 0;
let answers = new Array(MBTI_QUESTIONS.length).fill(null);
let currentResult = null; // { code, percentages, tiedAxes, partnerIndex, isFromDirectory }
let lastScreenBeforeDirectory = "start";

const screens = {
  start: document.getElementById("screen-start"),
  question: document.getElementById("screen-question"),
  analyzing: document.getElementById("screen-analyzing"),
  result: document.getElementById("screen-result"),
  directory: document.getElementById("screen-directory")
};

function showScreen(name) {
  Object.values(screens).forEach(s => {
    if (s) s.classList.remove("active");
  });
  if (screens[name]) screens[name].classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getArtworkUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function hideSavedPreview() {
  const box = document.getElementById("saved-image-preview");
  const img = document.getElementById("saved-image-el");
  if (box) box.classList.add("hidden");
  if (img) img.src = "";
}

// ==========================================
// 質問フロー
// ==========================================
function renderQuestion() {
  const total = MBTI_QUESTIONS.length;
  const q = MBTI_QUESTIONS[currentQuestionIndex];
  const answeredCount = answers.filter(a => a !== null).length;
  const progressPct = Math.round((answeredCount / total) * 100);

  document.getElementById("question-count").textContent = `Q${currentQuestionIndex + 1} / ${total}`;
  document.getElementById("progress-percent").textContent = `${progressPct}%`;
  document.getElementById("progress-bar-fill").style.width = `${progressPct}%`;
  document.getElementById("question-text").textContent = q.text;
  document.getElementById("question-text-en").textContent = q.textEn;

  const btnPrev = document.getElementById("btn-prev");
  btnPrev.disabled = currentQuestionIndex === 0;

  const container = document.getElementById("likert-container");
  container.innerHTML = "";
  const existingVal = answers[currentQuestionIndex];

  LIKERT_OPTIONS.forEach(opt => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "likert-btn";
    btn.dataset.val = String(opt.val);
    if (existingVal === opt.val) btn.classList.add("selected");

    btn.innerHTML = `
      <span class="likert-btn-labels">
        ${opt.label}
        <span class="likert-btn-en">${opt.labelEn}</span>
      </span>
      <span class="likert-dot" aria-hidden="true"></span>
    `;

    btn.addEventListener("click", () => {
      // 連打防止 & 選択フィードバック
      container.querySelectorAll(".likert-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      answers[currentQuestionIndex] = opt.val;

      const updatedAnswered = answers.filter(a => a !== null).length;
      const pct = Math.round((updatedAnswered / total) * 100);
      document.getElementById("progress-percent").textContent = `${pct}%`;
      document.getElementById("progress-bar-fill").style.width = `${pct}%`;

      setTimeout(() => {
        if (currentQuestionIndex < total - 1) {
          currentQuestionIndex++;
          renderQuestion();
        } else {
          startAnalyzing();
        }
      }, 170);
    });

    container.appendChild(btn);
  });
}

// ==========================================
// 診断スコア計算
// ==========================================
function calculateMBTI() {
  const raw = { EI: 0, SN: 0, TF: 0, JP: 0 };
  const strongCount = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  const maxPerAxis = 10; // 各軸5問 × ±2

  MBTI_QUESTIONS.forEach((q, idx) => {
    const val = answers[idx] ?? 0;
    const meta = AXES_META.find(a => a.key === q.axis);
    if (!meta) return;

    const delta = q.dir === meta.left ? val : -val;
    raw[q.axis] += delta;

    if (delta > 0) strongCount[meta.left] += delta === 2 ? 1.5 : 1;
    if (delta < 0) strongCount[meta.right] += delta === -2 ? 1.5 : 1;
  });

  const percentages = {};
  const tiedAxes = [];
  let code = "";

  AXES_META.forEach((meta, i) => {
    const score = raw[meta.key];
    const leftPct = Math.round(((score + maxPerAxis) / (maxPerAxis * 2)) * 100);
    percentages[meta.key] = { left: leftPct, right: 100 - leftPct };

    if (score > 0) {
      code += meta.left;
    } else if (score < 0) {
      code += meta.right;
    } else {
      tiedAxes.push(meta.key);
      if (strongCount[meta.left] > strongCount[meta.right]) {
        code += meta.left;
      } else if (strongCount[meta.right] > strongCount[meta.left]) {
        code += meta.right;
      } else {
        // 完全同点時は各軸の1問目の回答方向を参照
        const firstVal = answers[i] ?? 0;
        code += firstVal >= 0 ? meta.left : meta.right;
      }
    }
  });

  return { code, percentages, tiedAxes, partnerIndex: 0, isFromDirectory: false };
}

function startAnalyzing() {
  showScreen("analyzing");
  const statusJa = document.getElementById("analyzing-status");
  const statusEn = document.getElementById("analyzing-status-en");

  const steps = [
    { ja: "E / I（エネルギーの向き）を分析中…", en: "Analyzing Extraversion vs Introversion..." },
    { ja: "S / N（ものの見方）を分析中…", en: "Analyzing Observant vs Intuitive..." },
    { ja: "T / F（判断の軸）を分析中…", en: "Analyzing Thinking vs Feeling..." },
    { ja: "J / P（行動スタイル）と相棒を照合中…", en: "Matching your partner Pokémon..." }
  ];

  let stepIdx = 0;
  statusJa.textContent = steps[0].ja;
  statusEn.textContent = steps[0].en;

  const timer = setInterval(() => {
    stepIdx++;
    if (stepIdx < steps.length) {
      statusJa.textContent = steps[stepIdx].ja;
      statusEn.textContent = steps[stepIdx].en;
    } else {
      clearInterval(timer);
      currentResult = calculateMBTI();
      renderResult();
    }
  }, 460);
}

// ==========================================
// 結果描画
// ==========================================
function renderPartnerCard() {
  if (!currentResult) return;
  const typeInfo = MBTI_TYPES[currentResult.code];
  const partner = typeInfo.partners[currentResult.partnerIndex];

  const imgEl = document.getElementById("result-art-img");
  imgEl.src = getArtworkUrl(partner.id);
  imgEl.alt = `${partner.nameJa} / ${partner.nameEn}`;

  document.getElementById("result-partner-name").textContent = partner.nameJa;
  document.getElementById("result-partner-name-en").textContent = `No.${partner.id} ${partner.nameEn}`;
  document.getElementById("result-partner-reason").textContent = partner.reasonJa;
  document.getElementById("result-partner-reason-en").textContent = partner.reasonEn;

  const dotsEl = document.getElementById("partner-dots");
  dotsEl.innerHTML = "";
  typeInfo.partners.forEach((_, idx) => {
    const dot = document.createElement("span");
    dot.className = "partner-dot" + (idx === currentResult.partnerIndex ? " active" : "");
    dotsEl.appendChild(dot);
  });
}

function renderResult() {
  if (!currentResult) return;
  hideSavedPreview();

  const { code, percentages, tiedAxes, isFromDirectory } = currentResult;
  const info = MBTI_TYPES[code];
  const group = GROUP_META[info.group];

  const badge = document.getElementById("result-group-badge");
  badge.className = `group-badge group-${info.group}`;
  badge.textContent = `${group.ja}グループ / ${group.en}`;

  document.getElementById("result-mbti-code").textContent = code;
  document.getElementById("result-mbti-title").textContent = info.titleJa;
  document.getElementById("result-mbti-title-en").textContent = info.titleEn;

  renderPartnerCard();

  document.getElementById("result-summary").textContent = info.summaryJa;
  document.getElementById("result-summary-en").textContent = info.summaryEn;

  const strengthsEl = document.getElementById("result-strengths");
  strengthsEl.innerHTML = "";
  info.strengths.forEach(s => {
    const span = document.createElement("span");
    span.className = "strength-tag";
    span.textContent = `✦ ${s}`;
    strengthsEl.appendChild(span);
  });

  // 4軸パーセントバー
  const barsEl = document.getElementById("result-axes-bars");
  barsEl.innerHTML = "";
  AXES_META.forEach(meta => {
    const p = percentages[meta.key];
    const domIsLeft = code.includes(meta.left);

    const row = document.createElement("div");
    row.className = "axis-row";
    row.innerHTML = `
      <div class="axis-labels">
        <span class="${domIsLeft ? "dominant" : ""}">${meta.left} ${meta.leftJa} ${p.left}%</span>
        <span class="${!domIsLeft ? "dominant" : ""}">${p.right}% ${meta.rightJa} ${meta.right}</span>
      </div>
      <div class="axis-track">
        <div class="axis-fill-left" style="width:${p.left}%; background:${domIsLeft ? meta.color : "#e2d5c4"};"></div>
        <div class="axis-fill-right" style="width:${p.right}%; background:${!domIsLeft ? meta.color : "#e2d5c4"};"></div>
      </div>
    `;
    barsEl.appendChild(row);
  });

  if (isFromDirectory) {
    const note = document.createElement("p");
    note.className = "axis-tie-note";
    note.textContent = "※一覧からの閲覧のため目安のバランスを表示中 / Default preview from directory";
    barsEl.appendChild(note);
  } else if (tiedAxes.length > 0) {
    const note = document.createElement("p");
    note.className = "axis-tie-note";
    note.textContent = `※${tiedAxes.join("・")}はバランス型（50%前後）でした / Balanced axis`;
    barsEl.appendChild(note);
  }

  // 相性ボタン
  const matchEl = document.getElementById("result-best-match");
  matchEl.innerHTML = "";
  info.compatible.forEach(compCode => {
    const compInfo = MBTI_TYPES[compCode];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "match-pill";
    btn.textContent = `${compCode}（${compInfo.titleJa}）`;
    btn.addEventListener("click", () => {
      openTypePreview(compCode);
    });
    matchEl.appendChild(btn);
  });

  showScreen("result");
}

function openTypePreview(code) {
  const defaultP = {};
  AXES_META.forEach(meta => {
    defaultP[meta.key] = code.includes(meta.left) ? { left: 72, right: 28 } : { left: 28, right: 72 };
  });
  currentResult = {
    code,
    percentages: defaultP,
    tiedAxes: [],
    partnerIndex: 0,
    isFromDirectory: true
  };
  renderResult();
}

// ==========================================
// 全16タイプ一覧画面
// ==========================================
function renderDirectory() {
  const grid = document.getElementById("directory-grid");
  grid.innerHTML = "";

  Object.keys(MBTI_TYPES).forEach(code => {
    const info = MBTI_TYPES[code];
    const partner = info.partners[0];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dir-card";
    card.innerHTML = `
      <img src="${getArtworkUrl(partner.id)}" alt="${partner.nameJa}" loading="lazy" />
      <span class="dir-code">${code}</span>
      <span class="dir-title">${info.titleJa} / ${info.titleEn}</span>
      <span class="dir-poke">${partner.nameJa}</span>
    `;
    card.addEventListener("click", () => {
      openTypePreview(code);
    });
    grid.appendChild(card);
  });
}

// ==========================================
// 結果カードPNG生成（1080×1350）
// ==========================================
function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, byWord, maxLines) {
  const lines = [];
  let current = "";

  if (byWord) {
    const words = String(text || "").split(" ");
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
  } else {
    for (const ch of Array.from(String(text || ""))) {
      if (ctx.measureText(current + ch).width > maxWidth && current) {
        lines.push(current);
        current = ch;
      } else {
        current += ch;
      }
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    const out = lines.slice(0, maxLines);
    let last = out[maxLines - 1];
    while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) {
      last = last.slice(0, -1);
    }
    out[maxLines - 1] = last + "…";
    return out;
  }
  return lines;
}

async function loadImageForCanvas(url) {
  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    try {
      return await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = objUrl;
      });
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  } catch {
    const sep = url.includes("?") ? "&" : "?";
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = `${url}${sep}cors=${Date.now()}`;
    });
  }
}

async function generateResultCardCanvas() {
  const { code, percentages, partnerIndex } = currentResult;
  const info = MBTI_TYPES[code];
  const group = GROUP_META[info.group];
  const partner = info.partners[partnerIndex];

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const sansFont = `"Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif`;
  const serifFont = `"Hiragino Mincho ProN", "Yu Mincho", Georgia, serif`;

  // 1. 背景
  const bg = ctx.createRadialGradient(W / 2, 140, 80, W / 2, H / 2, 1100);
  bg.addColorStop(0, "#f8f1e7");
  bg.addColorStop(1, "#e8d8c4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. 鏡フレーム外枠
  const fx = 42;
  const fy = 36;
  const fw = W - 84;
  const fh = H - 72;
  const fr = 60;

  ctx.save();
  ctx.shadowColor = "rgba(64, 39, 22, 0.24)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  roundRectPath(ctx, fx, fy, fw, fh, fr);
  ctx.fillStyle = "#fcf7f0";
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, fx, fy, fw, fh, fr);
  ctx.clip();

  const redGrad = ctx.createLinearGradient(0, fy, 0, 152);
  redGrad.addColorStop(0, "#b5332d");
  redGrad.addColorStop(1, "#8e231e");
  ctx.fillStyle = redGrad;
  ctx.fillRect(fx, fy, fw, 116);

  ctx.fillStyle = "#2e2420";
  ctx.fillRect(fx, 152, fw, 14);
  ctx.restore();

  roundRectPath(ctx, fx, fy, fw, fh, fr);
  ctx.strokeStyle = "#744c2e";
  ctx.lineWidth = 9;
  ctx.stroke();

  // ヘッダーテキスト（赤帯内）
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f8e5ba";
  ctx.font = `bold 18px ${sansFont}`;
  ctx.fillText("16-TYPE PERSONALITY DIAGNOSTIC", W / 2, 74);
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 34px ${serifFont}`;
  ctx.fillText("推しポケモン MBTI鏡  /  Pokemon MBTI Mirror", W / 2, 118);

  // モンスターボール風留め具
  ctx.beginPath();
  ctx.arc(W / 2, 159, 25, 0, Math.PI * 2);
  ctx.fillStyle = "#f8f4ed";
  ctx.fill();
  ctx.strokeStyle = "#2e2420";
  ctx.lineWidth = 8;
  ctx.stroke();

  // 内側鏡面
  const mx = 76;
  const my = 204;
  const mw = W - 152;
  const mh = 1084;
  roundRectPath(ctx, mx, my, mw, mh, 42);
  ctx.fillStyle = "#fffdf9";
  ctx.fill();
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 4;
  ctx.stroke();

  // 3. グループバッジ & MBTIコード
  const grpText = `${group.ja}グループ / ${group.en}`;
  ctx.font = `bold 20px ${sansFont}`;
  const grpW = ctx.measureText(grpText).width + 48;
  roundRectPath(ctx, W / 2 - grpW / 2, 228, grpW, 38, 19);
  ctx.fillStyle = group.bg;
  ctx.fill();
  ctx.strokeStyle = group.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = group.main;
  ctx.fillText(grpText, W / 2, 247);

  ctx.fillStyle = "#8e231e";
  ctx.font = `bold 84px Georgia, serif`;
  ctx.fillText(code, W / 2, 326);

  ctx.fillStyle = "#382a23";
  ctx.font = `bold 30px ${serifFont}`;
  ctx.fillText(`${info.titleJa}  /  ${info.titleEn}`, W / 2, 382);

  // 4. 相棒ポケモン丸枠
  const artCX = W / 2;
  const artCY = 532;
  const artR = 124;

  ctx.beginPath();
  ctx.arc(artCX, artCY, artR, 0, Math.PI * 2);
  const artBg = ctx.createRadialGradient(artCX, artCY, 18, artCX, artCY, artR);
  artBg.addColorStop(0, "#ffffff");
  artBg.addColorStop(1, "#f5ead9");
  ctx.fillStyle = artBg;
  ctx.fill();
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 6;
  ctx.stroke();

  let pokeImg = null;
  try {
    pokeImg = await loadImageForCanvas(getArtworkUrl(partner.id));
  } catch {
    pokeImg = null;
  }

  if (pokeImg) {
    const maxDraw = 212;
    const scale = Math.min(maxDraw / pokeImg.width, maxDraw / pokeImg.height);
    const dw = pokeImg.width * scale;
    const dh = pokeImg.height * scale;
    ctx.save();
    ctx.beginPath();
    ctx.arc(artCX, artCY, artR - 4, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(pokeImg, artCX - dw / 2, artCY - dh / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.font = `76px ${sansFont}`;
    ctx.fillStyle = "#c9a45c";
    ctx.fillText("🪞", artCX, artCY + 6);
  }

  ctx.fillStyle = "#8e231e";
  ctx.font = `bold 36px ${serifFont}`;
  ctx.fillText(`相棒：${partner.nameJa}`, W / 2, 694);
  ctx.fillStyle = "#745f55";
  ctx.font = `21px ${sansFont}`;
  ctx.fillText(`Partner: No.${partner.id} ${partner.nameEn}`, W / 2, 730);

  // 5. 解説ボックス
  roundRectPath(ctx, 124, 760, W - 248, 120, 22);
  ctx.fillStyle = "#f9f3ea";
  ctx.fill();
  ctx.strokeStyle = "#dfd0ba";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = `bold 21px ${sansFont}`;
  const jaLines = wrapText(ctx, info.summaryJa, W - 296, false, 2);
  ctx.fillStyle = "#382a23";
  jaLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 792 + i * 28);
  });

  ctx.font = `16px ${sansFont}`;
  const enLines = wrapText(ctx, info.summaryEn, W - 296, true, 2);
  ctx.fillStyle = "#745f55";
  enLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 845 + i * 20);
  });

  // 6. 4軸バーボックス
  roundRectPath(ctx, 124, 900, W - 248, 218, 22);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#e5d5be";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#9c7b43";
  ctx.font = `bold 18px ${sansFont}`;
  ctx.fillText("✦ 4つの指標バランス / 4-Axis Profile ✦", W / 2, 926);

  const barLeft = 172;
  const barW = W - 344;
  AXES_META.forEach((meta, i) => {
    const y = 960 + i * 44;
    const p = percentages[meta.key];
    const domLeft = code.includes(meta.left);

    ctx.font = `${domLeft ? "bold " : ""}17px ${sansFont}`;
    ctx.fillStyle = domLeft ? "#382a23" : "#8f7a6f";
    ctx.textAlign = "left";
    ctx.fillText(`${meta.left} ${meta.leftJa} ${p.left}%`, barLeft, y);

    ctx.font = `${!domLeft ? "bold " : ""}17px ${sansFont}`;
    ctx.fillStyle = !domLeft ? "#382a23" : "#8f7a6f";
    ctx.textAlign = "right";
    ctx.fillText(`${p.right}% ${meta.rightJa} ${meta.right}`, barLeft + barW, y);

    // トラック
    const ty = y + 12;
    const th = 12;
    ctx.save();
    roundRectPath(ctx, barLeft, ty, barW, th, 6);
    ctx.clip();
    const lw = (barW * p.left) / 100;
    ctx.fillStyle = domLeft ? meta.color : "#e2d5c4";
    ctx.fillRect(barLeft, ty, lw, th);
    ctx.fillStyle = !domLeft ? meta.color : "#e2d5c4";
    ctx.fillRect(barLeft + lw, ty, barW - lw, th);
    ctx.restore();
  });

  // 7. 相性 & フッター
  ctx.textAlign = "center";
  const compStr = info.compatible.map(c => `${c}(${MBTI_TYPES[c].titleJa})`).join(" / ");
  const matchPill = `ベスト相性 / Best Match: ${compStr}`;
  ctx.font = `bold 19px ${sansFont}`;
  const mpW = Math.min(ctx.measureText(matchPill).width + 44, W - 220);
  roundRectPath(ctx, W / 2 - mpW / 2, 1138, mpW, 40, 20);
  ctx.fillStyle = "#f3e4e1";
  ctx.fill();
  ctx.strokeStyle = "#d9b4ae";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#852b27";
  ctx.fillText(matchPill, W / 2, 1159);

  ctx.fillStyle = "#852b27";
  ctx.font = `bold 21px ${sansFont}`;
  ctx.fillText("#ポケモンMBTI鏡   #PokemonMBTI", W / 2, 1214);

  if (window.location.protocol.startsWith("http") && window.location.hostname !== "localhost") {
    ctx.fillStyle = "#745f55";
    ctx.font = `17px ${sansFont}`;
    const hostPath = `${window.location.hostname}${window.location.pathname}`.replace(/\/$/, "");
    ctx.fillText(hostPath, W / 2, 1252);
  }

  return canvas;
}

async function saveResultCardAsPNG() {
  if (!currentResult) return;
  const btn = document.getElementById("btn-save-image");
  const origHTML = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `画像を生成中…<span class="btn-en">Generating PNG...</span>`;

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const canvas = await generateResultCardCanvas();
    const dataUrl = canvas.toDataURL("image/png");
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));

    const partner = MBTI_TYPES[currentResult.code].partners[currentResult.partnerIndex];
    const safeName = partner.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const fileName = `pokemon-mbti-${currentResult.code.toLowerCase()}-${safeName}.png`;

    const previewBox = document.getElementById("saved-image-preview");
    const previewImg = document.getElementById("saved-image-el");
    previewImg.src = dataUrl;
    previewBox.classList.remove("hidden");

    if (blob) {
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 10000);
    }

    previewBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (err) {
    console.error("PNG生成エラー:", err);
    alert("画像の生成に失敗しました。もう一度お試しください。\nFailed to generate PNG image.");
  } finally {
    btn.disabled = false;
    btn.innerHTML = origHTML;
  }
}

// ==========================================
// イベント登録
// ==========================================
document.getElementById("btn-start").addEventListener("click", () => {
  currentQuestionIndex = 0;
  answers = new Array(MBTI_QUESTIONS.length).fill(null);
  currentResult = null;
  renderQuestion();
  showScreen("question");
});

document.getElementById("btn-prev").addEventListener("click", () => {
  if (currentQuestionIndex > 0) {
    currentQuestionIndex--;
    renderQuestion();
  }
});

document.getElementById("btn-quit-to-start").addEventListener("click", () => {
  showScreen("start");
});

document.getElementById("btn-cycle-partner").addEventListener("click", () => {
  if (!currentResult) return;
  const total = MBTI_TYPES[currentResult.code].partners.length;
  currentResult.partnerIndex = (currentResult.partnerIndex + 1) % total;
  hideSavedPreview();
  renderPartnerCard();
});

document.getElementById("btn-share").addEventListener("click", () => {
  if (!currentResult) return;
  const info = MBTI_TYPES[currentResult.code];
  const partner = info.partners[currentResult.partnerIndex];
  const text =
    `🪞推しポケモン MBTI鏡の結果は…\n` +
    `【${currentResult.code}：${info.titleJa} / ${info.titleEn}】\n` +
    `相棒ポケモン / Partner：${partner.nameJa}（${partner.nameEn}）\n\n` +
    `#ポケモンMBTI鏡 #PokemonMBTI`;
  const url = window.location.href;
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  window.open(shareUrl, "_blank");
});

document.getElementById("btn-save-image").addEventListener("click", saveResultCardAsPNG);
document.getElementById("btn-close-preview").addEventListener("click", hideSavedPreview);

document.getElementById("btn-retry").addEventListener("click", () => {
  hideSavedPreview();
  currentQuestionIndex = 0;
  answers = new Array(MBTI_QUESTIONS.length).fill(null);
  currentResult = null;
  showScreen("start");
});

document.getElementById("btn-open-directory").addEventListener("click", () => {
  lastScreenBeforeDirectory = "result";
  renderDirectory();
  showScreen("directory");
});

document.getElementById("btn-directory-from-start").addEventListener("click", () => {
  lastScreenBeforeDirectory = "start";
  renderDirectory();
  showScreen("directory");
});

document.getElementById("btn-back-from-directory").addEventListener("click", () => {
  if (lastScreenBeforeDirectory === "result" && currentResult) {
    showScreen("result");
  } else {
    showScreen("start");
  }
});
