export function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
export function round(x, dp=2){
  const p = Math.pow(10, dp);
  return Math.round((Number(x) || 0)*p)/p;
}
export function fmt(x, dp=2){
  if (x === null || x === undefined || !Number.isFinite(Number(x))) return "—";
  return round(Number(x), dp).toLocaleString(undefined, { maximumFractionDigits: dp, minimumFractionDigits: 0 });
}
export function pct(x, dp=0){
  if (x === null || x === undefined || !Number.isFinite(Number(x))) return "—";
  return `${round(Number(x)*100, dp)}%`;
}

export function safeNum(x){
  const n = Number(x);
  return Number.isFinite(n) ? n : 0;
}

export function bmi({ weightKg, heightCm }){
  const w = safeNum(weightKg);
  const h = safeNum(heightCm)/100;
  if (!w || !h) return null;
  return w/(h*h);
}

// Unit conversions for import + normalization.
const MASS_FACTORS = {
  mcg: 1,
  ug: 1,
  mg: 1000,
  g: 1000*1000,
};

export function normalizeToUnit(value, fromUnit, toUnit){
  const v = safeNum(value);
  const f = MASS_FACTORS[String(fromUnit||"").toLowerCase()];
  const t = MASS_FACTORS[String(toUnit||"").toLowerCase()];
  if (!f || !t) return { ok:false, value: v };
  // Convert through mcg baseline
  const inMcg = v * f;
  return { ok:true, value: inMcg / t };
}

/** Draw a simple labeled horizontal bar chart. */
export function drawBarChart(ctx, items, { title="", valueAccessor, labelAccessor, maxValue=1, grid=5, displayAccessor=null } = {}){
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0,0,W,H);

  const pad = 26;
  const left = 160;
  const top = 18;
  const bottom = 20;
  const rows = Math.max(1, items.length);
  const rowH = (H - top - bottom) / rows;

  // title
  ctx.fillStyle = "rgba(232,238,252,.92)";
  ctx.font = "700 14px system-ui";
  if (title) ctx.fillText(title, pad, 16);

  // grid
  ctx.strokeStyle = "rgba(212,175,55,.16)";
  ctx.lineWidth = 1;
  for (let i=0;i<=grid;i++){
    const x = left + (W-left-pad) * (i/grid);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, H-bottom);
    ctx.stroke();
  }

  // bars
  for (let i=0;i<rows;i++){
    const it = items[i];
    const y = top + i*rowH;
    const label = labelAccessor(it);
    const raw = valueAccessor(it);
    const val = clamp((raw||0)/maxValue, 0, 1);

    // label
    ctx.fillStyle = "rgba(166,176,207,.95)";
    ctx.font = "600 12px system-ui";
    ctx.fillText(label, pad, y + rowH*0.65);

    // bar background
    const bx = left;
    const by = y + rowH*0.25;
    const bw = W - left - pad;
    const bh = Math.max(10, rowH*0.5);

    ctx.fillStyle = "rgba(11,20,48,.55)";
    ctx.fillRect(bx, by, bw, bh);

    // bar fill
    ctx.fillStyle = "rgba(239,68,68,.35)";
    ctx.fillRect(bx, by, bw*val, bh);

    // value text
    ctx.fillStyle = "rgba(232,238,252,.92)";
    ctx.font = "700 12px system-ui";
    const txt = displayAccessor ? String(displayAccessor(it)) : `${Math.round(val*100)}%`;
    ctx.fillText(txt, bx + bw + 8, y + rowH*0.65);
  }
}

/** Draw a range bar (0..max) with markers for target and UL and current value. */
export function drawRangeBar(ctx, { label, value, target, ul, max }){
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0,0,W,H);

  const pad = 24;
  const barY = H*0.55;
  const barH = 18;
  const barX = pad;
  const barW = W - pad*2;

  const denom = (max && max>0) ? max : 1;
  const xOf = (v) => barX + barW * clamp((v||0)/denom, 0, 1);

  // label
  ctx.fillStyle = "rgba(232,238,252,.92)";
  ctx.font = "800 14px system-ui";
  ctx.fillText(label || "—", pad, 18);

  // bar
  ctx.fillStyle = "rgba(11,20,48,.55)";
  ctx.fillRect(barX, barY, barW, barH);

  // target region
  if (target && target>0){
    ctx.fillStyle = "rgba(34,197,94,.20)";
    ctx.fillRect(barX, barY, xOf(target) - barX, barH);
  }

  // UL region overlay
  if (ul && ul>0){
    ctx.fillStyle = "rgba(245,158,11,.18)";
    ctx.fillRect(xOf(ul), barY, barX+barW - xOf(ul), barH);
  }

  // markers
  if (target && target>0){
    drawMarker(ctx, xOf(target), barY, barH, "T");
  }
  if (ul && ul>0){
    drawMarker(ctx, xOf(ul), barY, barH, "UL");
  }
  if (value !== null && value !== undefined){
    drawMarker(ctx, xOf(value), barY, barH, "You", true);
  }

  // axis labels
  ctx.fillStyle = "rgba(166,176,207,.95)";
  ctx.font = "600 11px system-ui";
  ctx.fillText("0", barX, barY + barH + 16);
  ctx.fillText(fmt(max, 0), barX + barW - 24, barY + barH + 16);
}

function drawMarker(ctx, x, y, h, text, strong=false){
  ctx.strokeStyle = strong ? "rgba(239,68,68,.95)" : "rgba(212,175,55,.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y-6);
  ctx.lineTo(x, y+h+6);
  ctx.stroke();

  ctx.fillStyle = strong ? "rgba(239,68,68,.95)" : "rgba(212,175,55,.9)";
  ctx.font = "800 10px system-ui";
  ctx.fillText(text, x+4, y-8);
}

/** Simple sparkline-style history chart. Expects [{xLabel, yValue}] */
export function drawHistory(ctx, points){
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0,0,W,H);

  const pad = 20;
  const innerW = W - pad*2;
  const innerH = H - pad*2;

  const vals = points.map(p => safeNum(p.yValue));
  const maxV = Math.max(1, ...vals);
  const minV = Math.min(0, ...vals);

  const xOf = (i) => pad + innerW * (points.length<=1 ? 0 : (i/(points.length-1)));
  const yOf = (v) => pad + innerH * (1 - (v - minV)/((maxV-minV)||1));

  // axes
  ctx.strokeStyle = "rgba(212,175,55,.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, pad);
  ctx.lineTo(pad, H-pad);
  ctx.lineTo(W-pad, H-pad);
  ctx.stroke();

  // line
  if (points.length){
    ctx.strokeStyle = "rgba(239,68,68,.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i=0;i<points.length;i++){
      const x = xOf(i);
      const y = yOf(points[i].yValue);
      if (i===0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }
    ctx.stroke();

    // dots
    ctx.fillStyle = "rgba(239,68,68,.95)";
    for (let i=0;i<points.length;i++){
      const x = xOf(i);
      const y = yOf(points[i].yValue);
      ctx.beginPath();
      ctx.arc(x,y,3,0,Math.PI*2);
      ctx.fill();
    }
  }

  // labels
  ctx.fillStyle = "rgba(166,176,207,.95)";
  ctx.font = "600 11px system-ui";
  ctx.fillText(fmt(maxV,1), pad+4, pad+10);
  ctx.fillText(fmt(minV,1), pad+4, H-pad-4);
}
