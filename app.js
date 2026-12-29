// ==========================================
// 状態管理
// ==========================================
let currentQuestionIndex = 0;
let answers = new Array(MBTI_QUESTIONS.length).fill(null);
let hasCompletedTest = false;
let myDiagnosisResult = null;
let currentResult = null;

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

  document.getElementById("btn-prev").disabled = currentQuestionIndex === 0;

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
    { ja: "E / I（トレーナーのエネルギー）を分析中…", en: "Analyzing Extraversion vs Introversion..." },
    { ja: "S / N（バトルと旅の見方）を分析中…", en: "Analyzing Observant vs Intuitive..." },
    { ja: "T / F（判断の軸）を分析中…", en: "Analyzing Thinking vs Feeling..." },
    { ja: "相棒3匹と今のGBLオススメ構築を選出中…", en: "Matching 3 partners and your GBL team..." }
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
// 相棒カード & GBLオススメ構築カード描画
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
  document.getElementById("btn-shuffle-dir").classList.toggle("hidden", !isFromDirectory);

  const dotsEl = document.getElementById("partner-dots");
  dotsEl.innerHTML = "";
  selectedPartners.forEach((_, idx) => {
    const dot = document.createElement("span");
    dot.className = "partner-dot" + (idx === partnerIndex ? " active" : "");
    dotsEl.appendChild(dot);
  });
}

function renderGBLTeamCard(team) {
  document.getElementById("result-gbl-subtitle").textContent = `${team.tag} / ${team.tagEn}`;
  document.getElementById("result-gbl-synergy").textContent = team.synergyJa;
  document.getElementById("result-gbl-synergy-en").textContent = team.synergyEn;

  const grid = document.getElementById("result-gbl-members");
  grid.innerHTML = "";

  team.members.forEach(m => {
    const slot = document.createElement("div");
    slot.className = "gbl-slot";

    const roleCls = m.role === "lead" ? "role-lead" : (m.role === "swap" ? "role-swap" : "role-closer");
    const artCls = m.isMega ? "gbl-art-wrap is-mega" : (m.isShadow ? "gbl-art-wrap is-shadow" : "gbl-art-wrap");

    const badges = [];
    if (m.isShadow) badges.push(`<span class="gbl-mini-badge shadow">シャドウ</span>`);
    if (m.isMega) badges.push(`<span class="gbl-mini-badge mega">メガ</span>`);
    if (m.moveBadge) badges.push(`<span class="gbl-mini-badge move">${m.moveBadge}</span>`);

    const img = document.createElement("img");
    img.src = getArtworkUrl(m.id);
    img.alt = `${m.nameJa} / ${m.nameEn}`;
    img.crossOrigin = "anonymous";
    if (m.fallbackId) {
      img.onerror = () => {
        img.onerror = null;
        img.src = getArtworkUrl(m.fallbackId);
      };
    }

    const roleSpan = document.createElement("span");
    roleSpan.className = `gbl-role ${roleCls}`;
    roleSpan.textContent = `${m.roleJa} / ${m.roleEn}`;

    const artWrap = document.createElement("div");
    artWrap.className = artCls;
    artWrap.appendChild(img);

    const nameEl = document.createElement("span");
    nameEl.className = "gbl-poke-name";
    nameEl.textContent = m.nameJa;

    slot.appendChild(roleSpan);
    slot.appendChild(artWrap);
    slot.appendChild(nameEl);

    if (badges.length > 0) {
      const badgeWrap = document.createElement("div");
      badgeWrap.className = "gbl-badges";
      badgeWrap.innerHTML = badges.join("");
      slot.appendChild(badgeWrap);
    }

    grid.appendChild(slot);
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
  renderGBLTeamCard(info.gblTeam);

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
    note.textContent = "※別タイプ閲覧のため目安バランスとランダム3匹を表示中 / Preview mode";
    barsEl.appendChild(note);
  } else if (tiedAxes.length > 0) {
    const note = document.createElement("p");
    note.className = "axis-tie-note";
    note.textContent = `※${tiedAxes.join("・")}はバランス型（50%前後）でした / Balanced axis`;
    barsEl.appendChild(note);
  }

  document.getElementById("btn-back-to-my-result").classList.toggle("hidden", !(isFromDirectory && myDiagnosisResult));

  const matchEl = document.getElementById("result-best-match");
  matchEl.innerHTML = "";
  info.compatible.forEach(compCode => {
    const compInfo = MBTI_TYPES[compCode];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "match-pill";
    btn.textContent = `${compCode}（${compInfo.titleJa}）`;
    btn.addEventListener("click", () => openTypePreview(compCode));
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
    const leadPoke = info.gblTeam.members[0];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dir-card";
    card.innerHTML = `
      <img src="${getArtworkUrl(randomShow.id)}" alt="${info.titleJa}" loading="lazy" />
      <span class="dir-code">${code}</span>
      <span class="dir-title">${info.titleJa} / ${info.titleEn}</span>
      <span class="dir-poke">初手：${leadPoke.nameJa} 他</span>
    `;
    card.addEventListener("click", () => openTypePreview(code));
    grid.appendChild(card);
  });
}

// ==========================================
// 結果カードPNG生成（1080×1560：相棒＋GBL3体構築収録）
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

async function fetchImageSingle(url) {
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

async function loadImageWithFallback(primaryId, fallbackId = null) {
  try {
    return await fetchImageSingle(getArtworkUrl(primaryId));
  } catch {
    if (fallbackId && fallbackId !== primaryId) {
      try {
        return await fetchImageSingle(getArtworkUrl(fallbackId));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function drawFitImage(ctx, img, cx, cy, maxSize) {
  const scale = Math.min(maxSize / img.width, maxSize / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
}

async function generateResultCardCanvas() {
  const { code, percentages, selectedPartners, partnerIndex, isFromDirectory } = currentResult;
  const info = MBTI_TYPES[code];
  const group = GROUP_META[info.group];
  const partner = selectedPartners[partnerIndex];
  const team = info.gblTeam;

  const W = 1080;
  const H = 1560;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const sansFont = `"Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif`;
  const serifFont = `"Hiragino Mincho ProN", "Yu Mincho", Georgia, serif`;

  // 背景
  const bg = ctx.createRadialGradient(W / 2, 140, 80, W / 2, H / 2, 1250);
  bg.addColorStop(0, "#f8f1e7");
  bg.addColorStop(1, "#e8d8c4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // フレーム外枠
  const fx = 42, fy = 32, fw = W - 84, fh = H - 64, fr = 60;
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
  const redGrad = ctx.createLinearGradient(0, fy, 0, 142);
  redGrad.addColorStop(0, "#b5332d");
  redGrad.addColorStop(1, "#8e231e");
  ctx.fillStyle = redGrad;
  ctx.fillRect(fx, fy, fw, 110);
  ctx.fillStyle = "#2e2420";
  ctx.fillRect(fx, 142, fw, 14);
  ctx.restore();

  roundRectPath(ctx, fx, fy, fw, fh, fr);
  ctx.strokeStyle = "#744c2e";
  ctx.lineWidth = 9;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f8e5ba";
  ctx.font = `bold 18px ${sansFont}`;
  ctx.fillText("16-TYPE & GBL PARTNER DIAGNOSTIC", W / 2, 68);
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 33px ${serifFont}`;
  ctx.fillText("推しポケモン MBTI鏡  /  Pokemon MBTI Mirror", W / 2, 110);

  ctx.beginPath();
  ctx.arc(W / 2, 149, 24, 0, Math.PI * 2);
  ctx.fillStyle = "#f8f4ed";
  ctx.fill();
  ctx.strokeStyle = "#2e2420";
  ctx.lineWidth = 8;
  ctx.stroke();

  // 内側鏡面
  roundRectPath(ctx, 76, 194, W - 152, 1304, 42);
  ctx.fillStyle = "#fffdf9";
  ctx.fill();
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 4;
  ctx.stroke();

  // グループバッジ & コード
  const grpText = `${group.ja}グループ / ${group.en}`;
  ctx.font = `bold 19px ${sansFont}`;
  const grpW = ctx.measureText(grpText).width + 44;
  roundRectPath(ctx, W / 2 - grpW / 2, 218, grpW, 36, 18);
  ctx.fillStyle = group.bg;
  ctx.fill();
  ctx.strokeStyle = group.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = group.main;
  ctx.fillText(grpText, W / 2, 236);

  ctx.fillStyle = "#8e231e";
  ctx.font = `bold 74px Georgia, serif`;
  ctx.fillText(code, W / 2, 302);
  ctx.fillStyle = "#382a23";
  ctx.font = `bold 26px ${serifFont}`;
  ctx.fillText(`${info.titleJa}  /  ${info.titleEn}`, W / 2, 348);

  // 相棒画像＆GBL3体画像を並列ロード
  const [partnerImg, gblImg0, gblImg1, gblImg2] = await Promise.all([
    loadImageWithFallback(partner.id),
    loadImageWithFallback(team.members[0].id, team.members[0].fallbackId),
    loadImageWithFallback(team.members[1].id, team.members[1].fallbackId),
    loadImageWithFallback(team.members[2].id, team.members[2].fallbackId)
  ]);
  const gblImgs = [gblImg0, gblImg1, gblImg2];

  // 相棒丸枠
  const artCX = W / 2, artCY = 478, artR = 102;
  ctx.beginPath();
  ctx.arc(artCX, artCY, artR, 0, Math.PI * 2);
  const artBg = ctx.createRadialGradient(artCX, artCY, 16, artCX, artCY, artR);
  artBg.addColorStop(0, "#ffffff");
  artBg.addColorStop(1, "#f5ead9");
  ctx.fillStyle = artBg;
  ctx.fill();
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 6;
  ctx.stroke();

  if (partnerImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(artCX, artCY, artR - 4, 0, Math.PI * 2);
    ctx.clip();
    drawFitImage(ctx, partnerImg, artCX, artCY, 178);
    ctx.restore();
  } else {
    ctx.font = `68px ${sansFont}`;
    ctx.fillStyle = "#c9a45c";
    ctx.fillText("🪞", artCX, artCY + 6);
  }

  ctx.fillStyle = "#8e231e";
  ctx.font = `bold 30px ${serifFont}`;
  ctx.fillText(`相棒：${partner.nameJa}`, W / 2, 608);

  const subPartnerText = !isFromDirectory && partner.matchPct != null
    ? `No.${partner.id} ${partner.nameEn}  |  シンクロ率 ${partner.matchPct}%`
    : `No.${partner.id} ${partner.nameEn}`;
  ctx.fillStyle = "#745f55";
  ctx.font = `19px ${sansFont}`;
  ctx.fillText(subPartnerText, W / 2, 640);

  const trioLine = `選出3匹 / Top 3: ` + selectedPartners.map(p => p.nameJa).join(" ・ ");
  ctx.fillStyle = "#9c7b43";
  ctx.font = `bold 16px ${sansFont}`;
  ctx.fillText(trioLine, W / 2, 668);

  // GBLオススメ構築ボックス
  const gx = 114, gy = 692, gw = W - 228, gh = 266;
  roundRectPath(ctx, gx, gy, gw, gh, 24);
  ctx.fillStyle = "#eff5fb";
  ctx.fill();
  ctx.strokeStyle = "#b6cde0";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#244b6d";
  ctx.font = `bold 20px ${sansFont}`;
  ctx.fillText("⚔️ GBLオススメ3体パーティ / GBL Team Pick", W / 2, gy + 24);
  ctx.fillStyle = "#54738e";
  ctx.font = `bold 15px ${sansFont}`;
  ctx.fillText(`${team.tag} / ${team.tagEn}`, W / 2, gy + 48);

  const slotW = 256, slotH = 152, slotGap = 18;
  const slotsStartX = W / 2 - (slotW * 3 + slotGap * 2) / 2;
  const slotY = gy + 64;

  team.members.forEach((m, i) => {
    const sx = slotsStartX + i * (slotW + slotGap);
    const scx = sx + slotW / 2;
    roundRectPath(ctx, sx, slotY, slotW, slotH, 18);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#cde0ee";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 役割ピル
    const roleBg = m.role === "lead" ? "#fbeae7" : (m.role === "swap" ? "#e8f3fb" : "#f0ebf9");
    const roleFg = m.role === "lead" ? "#8f2d23" : (m.role === "swap" ? "#225a82" : "#573d88");
    const roleText = `${m.roleJa} / ${m.roleEn}`;
    ctx.font = `bold 13px ${sansFont}`;
    const rw = ctx.measureText(roleText).width + 20;
    roundRectPath(ctx, scx - rw / 2, slotY + 8, rw, 22, 11);
    ctx.fillStyle = roleBg;
    ctx.fill();
    ctx.fillStyle = roleFg;
    ctx.fillText(roleText, scx, slotY + 19);

    // 画像枠（シャドウ・メガ演出）
    const pcy = slotY + 69;
    if (m.isShadow) {
      ctx.beginPath();
      ctx.arc(scx, pcy, 36, 0, Math.PI * 2);
      const sg = ctx.createRadialGradient(scx, pcy, 8, scx, pcy, 36);
      sg.addColorStop(0, "#ffffff");
      sg.addColorStop(1, "#cfa6ea");
      ctx.fillStyle = sg;
      ctx.fill();
    } else if (m.isMega) {
      ctx.beginPath();
      ctx.arc(scx, pcy, 36, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#cf82be";
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    if (gblImgs[i]) {
      drawFitImage(ctx, gblImgs[i], scx, pcy, 68);
    }

    ctx.fillStyle = "#382a23";
    ctx.font = `bold 17px ${sansFont}`;
    ctx.fillText(m.nameJa, scx, slotY + 116);

    const tagParts = [];
    if (m.isShadow) tagParts.push("シャドウ");
    if (m.isMega) tagParts.push("メガ");
    if (m.moveBadge) tagParts.push(m.moveBadge);
    if (tagParts.length > 0) {
      ctx.fillStyle = m.isShadow ? "#6c2b90" : (m.isMega ? "#823462" : "#54473f");
      ctx.font = `bold 12px ${sansFont}`;
      ctx.fillText(tagParts.join(" · "), scx, slotY + 137);
    }
  });

  // 補完メモ
  ctx.font = `14px ${sansFont}`;
  ctx.fillStyle = "#2b465e";
  const synLines = wrapText(ctx, team.synergyJa, gw - 44, false, 2);
  synLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, gy + 230 + idx * 19);
  });

  // 性格まとめボックス
  roundRectPath(ctx, 114, 976, W - 228, 108, 22);
  ctx.fillStyle = "#f9f3ea";
  ctx.fill();
  ctx.strokeStyle = "#dfd0ba";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = `bold 19px ${sansFont}`;
  const jaLines = wrapText(ctx, info.summaryJa, W - 276, false, 2);
  ctx.fillStyle = "#382a23";
  jaLines.forEach((line, i) => ctx.fillText(line, W / 2, 1004 + i * 25));

  ctx.font = `14px ${sansFont}`;
  const enLines = wrapText(ctx, info.summaryEn, W - 276, true, 2);
  ctx.fillStyle = "#745f55";
  enLines.forEach((line, i) => ctx.fillText(line, W / 2, 1054 + i * 18));

  // 4軸バーボックス
  roundRectPath(ctx, 114, 1102, W - 228, 212, 22);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#e5d5be";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#9c7b43";
  ctx.font = `bold 18px ${sansFont}`;
  ctx.fillText("✦ 4つの指標バランス / 4-Axis Profile ✦", W / 2, 1126);

  const barLeft = 162, barW = W - 324;
  AXES_META.forEach((meta, i) => {
    const y = 1158 + i * 41;
    const p = percentages[meta.key];
    const domLeft = code.includes(meta.left);

    ctx.font = `${domLeft ? "bold " : ""}16px ${sansFont}`;
    ctx.fillStyle = domLeft ? "#382a23" : "#8f7a6f";
    ctx.textAlign = "left";
    ctx.fillText(`${meta.left} ${meta.leftJa} ${p.left}%`, barLeft, y);

    ctx.font = `${!domLeft ? "bold " : ""}16px ${sansFont}`;
    ctx.fillStyle = !domLeft ? "#382a23" : "#8f7a6f";
    ctx.textAlign = "right";
    ctx.fillText(`${p.right}% ${meta.rightJa} ${meta.right}`, barLeft + barW, y);

    const ty = y + 11, th = 11;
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

  // 相性 & フッター
  ctx.textAlign = "center";
  const compStr = info.compatible.map(c => `${c}(${MBTI_TYPES[c].titleJa})`).join(" / ");
  const matchPill = `ベスト相性 / Best Match: ${compStr}`;
  ctx.font = `bold 18px ${sansFont}`;
  const mpW = Math.min(ctx.measureText(matchPill).width + 40, W - 210);
  roundRectPath(ctx, W / 2 - mpW / 2, 1332, mpW, 38, 19);
  ctx.fillStyle = "#f3e4e1";
  ctx.fill();
  ctx.strokeStyle = "#d9b4ae";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#852b27";
  ctx.fillText(matchPill, W / 2, 1351);

  ctx.fillStyle = "#852b27";
  ctx.font = `bold 21px ${sansFont}`;
  ctx.fillText("#ポケモンMBTI鏡   #PokemonMBTI", W / 2, 1408);

  if (window.location.protocol.startsWith("http") && window.location.hostname !== "localhost") {
    ctx.fillStyle = "#745f55";
    ctx.font = `17px ${sansFont}`;
    const hostPath = `${window.location.hostname}${window.location.pathname}`.replace(/\/$/, "");
    ctx.fillText(hostPath, W / 2, 1446);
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
  const gblLine = info.gblTeam.members
    .map(m => `${m.roleJa}:${m.isShadow ? "S" : ""}${m.nameJa}`)
    .join(" / ");

  const text =
    `🪞推しポケモン MBTI鏡の結果は…\n` +
    `【${currentResult.code}：${info.titleJa} / ${info.titleEn}】\n` +
    `相棒：${partner.nameJa}（${partner.nameEn}）${syncText}\n` +
    `⚔️GBL構築：${gblLine}\n\n` +
    `#ポケモンMBTI鏡 #PokemonMBTI #GBL`;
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
