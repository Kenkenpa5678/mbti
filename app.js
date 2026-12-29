// ==========================================
// 状態管理
// ==========================================
let currentQuestionIndex = 0;
let answers = new Array(MBTI_QUESTIONS.length).fill(null);
let hasCompletedTest = false;
let myDiagnosisResult = null; // 自分の診断結果を保持
let currentResult = null;     // { code, percentages, tiedAxes, selectedPartners, partnerIndex, isFromDirectory }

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
// 10匹の候補から、回答スコアに合う3匹を自動選出
// ==========================================
function selectTopThreePartners(code, percentages) {
  const candidates = MBTI_TYPES[code].partners;

  // 各軸における優位側パーセンテージ（50〜100）
  const userDom = AXES_META.map(meta => {
    const p = percentages[meta.key];
    return Math.max(p.left, p.right);
  });

  const scored = candidates.map((poke, idx) => {
    const pref = poke.pref || [75, 75, 75, 75];
    let sumSq = 0;
    for (let i = 0; i < 4; i++) {
      const diff = userDom[i] - pref[i];
      sumSq += diff * diff;
    }
    const dist = Math.sqrt(sumSq);
    const matchPct = Math.max(70, Math.min(99, Math.round(99 - dist * 0.42)));
    return { ...poke, dist, matchPct, origIndex: idx };
  });

  scored.sort((a, b) => a.dist - b.dist || a.origIndex - b.origIndex);
  return scored.slice(0, 3);
}

// 解放後の別タイプ閲覧用：10匹からランダムに3匹を選出
function pickRandomThreePartners(code) {
  const pool = [...MBTI_TYPES[code].partners];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3).map(p => ({ ...p, matchPct: null }));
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
  const maxPerAxis = 10;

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
        const firstVal = answers[i] ?? 0;
        code += firstVal >= 0 ? meta.left : meta.right;
      }
    }
  });

  const selectedPartners = selectTopThreePartners(code, percentages);

  return {
    code,
    percentages,
    tiedAxes,
    selectedPartners,
    partnerIndex: 0,
    isFromDirectory: false
  };
}

function startAnalyzing() {
  showScreen("analyzing");
  const statusJa = document.getElementById("analyzing-status");
  const statusEn = document.getElementById("analyzing-status-en");

  const steps = [
    { ja: "E / I（エネルギーの向き）を分析中…", en: "Analyzing Extraversion vs Introversion..." },
    { ja: "S / N（ものの見方）を分析中…", en: "Analyzing Observant vs Intuitive..." },
    { ja: "T / F（判断の軸）を分析中…", en: "Analyzing Thinking vs Feeling..." },
    { ja: "候補10匹からピッタリの3匹を選出中…", en: "Selecting your top 3 partners from 10 candidates..." }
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
      hasCompletedTest = true;
      myDiagnosisResult = calculateMBTI();
      currentResult = { ...myDiagnosisResult };
      renderResult();
    }
  }, 460);
}

// ==========================================
// 結果描画
// ==========================================
function renderPartnerCard() {
  if (!currentResult) return;
  const { selectedPartners, partnerIndex, isFromDirectory } = currentResult;
  const partner = selectedPartners[partnerIndex];
  const totalPicks = selectedPartners.length;

  const pickBadge = document.getElementById("result-pick-badge");
  if (!isFromDirectory && partner.matchPct != null) {
    pickBadge.textContent = `10匹中・選出 #${partnerIndex + 1} / ${totalPicks}（シンクロ率 ${partner.matchPct}%）`;
  } else {
    pickBadge.textContent = `10匹中・ランダム選出 #${partnerIndex + 1} / ${totalPicks}`;
  }

  const imgEl = document.getElementById("result-art-img");
  imgEl.src = getArtworkUrl(partner.id);
  imgEl.alt = `${partner.nameJa} / ${partner.nameEn}`;

  document.getElementById("result-partner-name").textContent = partner.nameJa;
  document.getElementById("result-partner-name-en").textContent = `No.${partner.id} ${partner.nameEn}`;
  document.getElementById("result-partner-reason").textContent = partner.reasonJa;
  document.getElementById("result-partner-reason-en").textContent = partner.reasonEn;

  // 選出された3匹のミニタブ
  const tabsEl = document.getElementById("partner-tabs");
  tabsEl.innerHTML = "";
  selectedPartners.forEach((p, idx) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "partner-tab-btn" + (idx === partnerIndex ? " active" : "");
    tab.innerHTML = `
      <img src="${getArtworkUrl(p.id)}" alt="${p.nameJa}" />
      <span class="partner-tab-name">${idx + 1}. ${p.nameJa}</span>
    `;
    tab.addEventListener("click", () => {
      currentResult.partnerIndex = idx;
      hideSavedPreview();
      renderPartnerCard();
    });
    tabsEl.appendChild(tab);
  });

  document.getElementById("btn-cycle-partner").textContent = `次の選出ポケモンへ / Next (${partnerIndex + 1}/${totalPicks})`;

  const shuffleBtn = document.getElementById("btn-shuffle-dir");
  if (isFromDirectory) {
    shuffleBtn.classList.remove("hidden");
  } else {
    shuffleBtn.classList.add("hidden");
  }

  const dotsEl = document.getElementById("partner-dots");
  dotsEl.innerHTML = "";
  selectedPartners.forEach((_, idx) => {
    const dot = document.createElement("span");
    dot.className = "partner-dot" + (idx === partnerIndex ? " active" : "");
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
    note.textContent = "※別タイプ閲覧のため目安のバランスとランダム3匹を表示中 / Preview mode (3 random picks)";
    barsEl.appendChild(note);
  } else if (tiedAxes.length > 0) {
    const note = document.createElement("p");
    note.className = "axis-tie-note";
    note.textContent = `※${tiedAxes.join("・")}はバランス型（50%前後）でした / Balanced axis`;
    barsEl.appendChild(note);
  }

  const backMyBtn = document.getElementById("btn-back-to-my-result");
  if (isFromDirectory && myDiagnosisResult) {
    backMyBtn.classList.remove("hidden");
  } else {
    backMyBtn.classList.add("hidden");
  }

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
  if (!hasCompletedTest) return;
  const defaultP = {};
  AXES_META.forEach(meta => {
    defaultP[meta.key] = code.includes(meta.left) ? { left: 72, right: 28 } : { left: 28, right: 72 };
  });
  currentResult = {
    code,
    percentages: defaultP,
    tiedAxes: [],
    selectedPartners: pickRandomThreePartners(code),
    partnerIndex: 0,
    isFromDirectory: true
  };
  renderResult();
}

// ==========================================
// 全16タイプ一覧画面（診断後のみ解放）
// ==========================================
function renderDirectory() {
  if (!hasCompletedTest) return;
  const grid = document.getElementById("directory-grid");
  grid.innerHTML = "";

  Object.keys(MBTI_TYPES).forEach(code => {
    const info = MBTI_TYPES[code];
    const randomShow = info.partners[Math.floor(Math.random() * info.partners.length)];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dir-card";
    card.innerHTML = `
      <img src="${getArtworkUrl(randomShow.id)}" alt="${info.titleJa}" loading="lazy" />
      <span class="dir-code">${code}</span>
      <span class="dir-title">${info.titleJa} / ${info.titleEn}</span>
      <span class="dir-poke">候補10匹 / 10 candidates</span>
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
  const { code, percentages, selectedPartners, partnerIndex, isFromDirectory } = currentResult;
  const info = MBTI_TYPES[code];
  const group = GROUP_META[info.group];
  const partner = selectedPartners[partnerIndex];

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const sansFont = `"Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif`;
  const serifFont = `"Hiragino Mincho ProN", "Yu Mincho", Georgia, serif`;

  const bg = ctx.createRadialGradient(W / 2, 140, 80, W / 2, H / 2, 1100);
  bg.addColorStop(0, "#f8f1e7");
  bg.addColorStop(1, "#e8d8c4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const fx = 42, fy = 36, fw = W - 84, fh = H - 72, fr = 60;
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

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f8e5ba";
  ctx.font = `bold 18px ${sansFont}`;
  ctx.fillText("16-TYPE PERSONALITY DIAGNOSTIC", W / 2, 74);
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 34px ${serifFont}`;
  ctx.fillText("推しポケモン MBTI鏡  /  Pokemon MBTI Mirror", W / 2, 118);

  ctx.beginPath();
  ctx.arc(W / 2, 159, 25, 0, Math.PI * 2);
  ctx.fillStyle = "#f8f4ed";
  ctx.fill();
  ctx.strokeStyle = "#2e2420";
  ctx.lineWidth = 8;
  ctx.stroke();

  roundRectPath(ctx, 76, 204, W - 152, 1084, 42);
  ctx.fillStyle = "#fffdf9";
  ctx.fill();
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 4;
  ctx.stroke();

  const grpText = `${group.ja}グループ / ${group.en}`;
  ctx.font = `bold 20px ${sansFont}`;
  const grpW = ctx.measureText(grpText).width + 48;
  roundRectPath(ctx, W / 2 - grpW / 2, 226, grpW, 38, 19);
  ctx.fillStyle = group.bg;
  ctx.fill();
  ctx.strokeStyle = group.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = group.main;
  ctx.fillText(grpText, W / 2, 245);

  ctx.fillStyle = "#8e231e";
  ctx.font = `bold 82px Georgia, serif`;
  ctx.fillText(code, W / 2, 322);

  ctx.fillStyle = "#382a23";
  ctx.font = `bold 28px ${serifFont}`;
  ctx.fillText(`${info.titleJa}  /  ${info.titleEn}`, W / 2, 376);

  // 相棒丸枠
  const artCX = W / 2, artCY = 524, artR = 118;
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
    const maxDraw = 202;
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
  ctx.font = `bold 34px ${serifFont}`;
  ctx.fillText(`相棒：${partner.nameJa}`, W / 2, 676);

  const subPartnerText = !isFromDirectory && partner.matchPct != null
    ? `No.${partner.id} ${partner.nameEn}  |  シンクロ率 ${partner.matchPct}%`
    : `No.${partner.id} ${partner.nameEn}`;
  ctx.fillStyle = "#745f55";
  ctx.font = `20px ${sansFont}`;
  ctx.fillText(subPartnerText, W / 2, 712);

  // 選出3匹リスト
  const trioLine = `選出3匹 / Top 3: ` + selectedPartners.map(p => p.nameJa).join(" ・ ");
  ctx.fillStyle = "#9c7b43";
  ctx.font = `bold 17px ${sansFont}`;
  ctx.fillText(trioLine, W / 2, 744);

  roundRectPath(ctx, 124, 766, W - 248, 118, 22);
  ctx.fillStyle = "#f9f3ea";
  ctx.fill();
  ctx.strokeStyle = "#dfd0ba";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = `bold 20px ${sansFont}`;
  const jaLines = wrapText(ctx, info.summaryJa, W - 296, false, 2);
  ctx.fillStyle = "#382a23";
  jaLines.forEach((line, i) => ctx.fillText(line, W / 2, 796 + i * 27));

  ctx.font = `15px ${sansFont}`;
  const enLines = wrapText(ctx, info.summaryEn, W - 296, true, 2);
  ctx.fillStyle = "#745f55";
  enLines.forEach((line, i) => ctx.fillText(line, W / 2, 849 + i * 20));

  roundRectPath(ctx, 124, 902, W - 248, 218, 22);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#e5d5be";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#9c7b43";
  ctx.font = `bold 18px ${sansFont}`;
  ctx.fillText("✦ 4つの指標バランス / 4-Axis Profile ✦", W / 2, 928);

  const barLeft = 172, barW = W - 344;
  AXES_META.forEach((meta, i) => {
    const y = 962 + i * 44;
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

    const ty = y + 12, th = 12;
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

  ctx.textAlign = "center";
  const compStr = info.compatible.map(c => `${c}(${MBTI_TYPES[c].titleJa})`).join(" / ");
  const matchPill = `ベスト相性 / Best Match: ${compStr}`;
  ctx.font = `bold 19px ${sansFont}`;
  const mpW = Math.min(ctx.measureText(matchPill).width + 44, W - 220);
  roundRectPath(ctx, W / 2 - mpW / 2, 1140, mpW, 40, 20);
  ctx.fillStyle = "#f3e4e1";
  ctx.fill();
  ctx.strokeStyle = "#d9b4ae";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#852b27";
  ctx.fillText(matchPill, W / 2, 1161);

  ctx.fillStyle = "#852b27";
  ctx.font = `bold 21px ${sansFont}`;
  ctx.fillText("#ポケモンMBTI鏡   #PokemonMBTI", W / 2, 1216);

  if (window.location.protocol.startsWith("http") && window.location.hostname !== "localhost") {
    ctx.fillStyle = "#745f55";
    ctx.font = `17px ${sansFont}`;
    const hostPath = `${window.location.hostname}${window.location.pathname}`.replace(/\/$/, "");
    ctx.fillText(hostPath, W / 2, 1254);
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

    const partner = currentResult.selectedPartners[currentResult.partnerIndex];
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
  const total = currentResult.selectedPartners.length;
  currentResult.partnerIndex = (currentResult.partnerIndex + 1) % total;
  hideSavedPreview();
  renderPartnerCard();
});

document.getElementById("btn-shuffle-dir").addEventListener("click", () => {
  if (!currentResult || !currentResult.isFromDirectory) return;
  currentResult.selectedPartners = pickRandomThreePartners(currentResult.code);
  currentResult.partnerIndex = 0;
  hideSavedPreview();
  renderPartnerCard();
});

document.getElementById("btn-back-to-my-result").addEventListener("click", () => {
  if (!myDiagnosisResult) return;
  currentResult = { ...myDiagnosisResult };
  renderResult();
});

document.getElementById("btn-share").addEventListener("click", () => {
  if (!currentResult) return;
  const info = MBTI_TYPES[currentResult.code];
  const partner = currentResult.selectedPartners[currentResult.partnerIndex];
  const syncText = !currentResult.isFromDirectory && partner.matchPct != null
    ? `（シンクロ率 ${partner.matchPct}%）`
    : "";
  const trioJa = currentResult.selectedPartners.map(p => p.nameJa).join("・");

  const text =
    `🪞推しポケモン MBTI鏡の結果は…\n` +
    `【${currentResult.code}：${info.titleJa} / ${info.titleEn}】\n` +
    `相棒ポケモン：${partner.nameJa}（${partner.nameEn}）${syncText}\n` +
    `選出された3匹：${trioJa}\n\n` +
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
  hasCompletedTest = false;
  myDiagnosisResult = null;
  currentResult = null;
  showScreen("start");
});

document.getElementById("btn-open-directory").addEventListener("click", () => {
  if (!hasCompletedTest) return;
  renderDirectory();
  showScreen("directory");
});

document.getElementById("btn-back-from-directory").addEventListener("click", () => {
  if (currentResult) {
    showScreen("result");
  } else {
    showScreen("start");
  }
});
