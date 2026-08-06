/* ============================================================
   ProLens Studio — filters.js (ES module)
   Filter + compute engine. Pure, dependency-free pixel kernels
   shared by the main thread (synchronous fallback path) AND the
   Web Worker (async path) — a single source of truth.
     • PLFilters : color/style kernels (filter pipeline)
     • PLCompute : heavy analysis tasks (magic-wand flood fill,
                   AI subject/sky segmentation, face detection,
                   diffusion inpainting) offloaded to worker.js
   Also owns the worker client (getPLWorker / postPLJob) and the
   filter entry points (applyFilter / applyFilterAsync / WebGL).
   ============================================================
   NOTE: this module must NOT import state.js — worker.js imports
   it too, and the DOM does not exist inside the Worker. The pure
   kernels (PLFilters / PLCompute) have zero state dependencies;
   the entry points below resolve shared state via globals at call
   time on the main thread. */

export const PLFilters = {
  // Horizontal motion blur (12px trailing average)
  motionBlur(p, w, h) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (x < w - 12) {
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let k = 0; k < 12; k++) sum += p[((y * w + x + k) * 4) + c];
          p[(y * w + x) * 4 + c] = sum / 12;
        }
      }
    }
    return p;
  },
  // High dynamic range lift
  hdr(p) {
    for (let i = 0; i < p.length; i += 4) {
      p[i] = Math.min(255, p[i] * 1.3 + 10);
      p[i + 1] = Math.min(255, p[i + 1] * 1.3 + 10);
      p[i + 2] = Math.min(255, p[i + 2] * 1.2 + 5);
    }
    return p;
  },
  // Luminance grayscale
  bw(p) {
    for (let i = 0; i < p.length; i += 4) {
      const g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
      p[i] = p[i + 1] = p[i + 2] = g;
    }
    return p;
  },
  // Warm sepia/vintage shift
  vintage(p) {
    for (let i = 0; i < p.length; i += 4) {
      p[i] = Math.min(255, p[i] * 1.1 + 20);
      p[i + 1] = Math.min(255, p[i + 1] * 0.95 + 10);
      p[i + 2] = Math.min(255, p[i + 2] * 0.8);
    }
    return p;
  },
  // Neon cyberpunk split-tone
  cyberpunk(p) {
    for (let i = 0; i < p.length; i += 4) {
      const g = (p[i] + p[i + 1] + p[i + 2]) / 3;
      p[i] = Math.min(255, g * 0.5 + p[i] * 0.7 + 30);
      p[i + 1] = Math.min(255, g * 0.3);
      p[i + 2] = Math.min(255, g * 0.5 + p[i + 2] * 0.8 + 40);
    }
    return p;
  },
  // Kuwahara-style oil paint (16 intensity buckets, dominant bucket)
  oilPaint(p, w, h) {
    const radius = 4, out = new Uint8ClampedArray(p);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let bestCount = 0, bestR = 0, bestG = 0, bestB = 0;
      const buckets = new Array(16).fill(null).map(() => ({ r: 0, g: 0, b: 0, n: 0 }));
      for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const ni = (ny * w + nx) * 4, inten = Math.round((p[ni] + p[ni + 1] + p[ni + 2]) / 3 * 15 / 255);
        buckets[inten].r += p[ni]; buckets[inten].g += p[ni + 1]; buckets[inten].b += p[ni + 2]; buckets[inten].n++;
      }
      for (let bk = 0; bk < 16; bk++) if (buckets[bk].n > bestCount) { bestCount = buckets[bk].n; bestR = buckets[bk].r; bestG = buckets[bk].g; bestB = buckets[bk].b; }
      const oi = (y * w + x) * 4;
      if (bestCount > 0) { out[oi] = Math.round(bestR / bestCount); out[oi + 1] = Math.round(bestG / bestCount); out[oi + 2] = Math.round(bestB / bestCount); }
    }
    return out;
  },
  // Pencil sketch: grayscale + inverted blur + color-dodge
  pencilSketch(p, w, h) {
    const gray = new Float32Array(w * h);
    for (let i = 0; i < p.length; i += 4) gray[i / 4] = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
    const inv = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, c = 0;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < w && ny >= 0 && ny < h) { s += gray[ny * w + nx]; c++; }
      }
      inv[y * w + x] = 255 - s / c;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; const g = gray[y * w + x], iv = inv[y * w + x];
      const v = Math.min(255, Math.round(g * 255 / (255 - iv + 1)));
      p[i] = p[i + 1] = p[i + 2] = v;
    }
    return p;
  },
  // Watercolor: edge-aware selective averaging + color quantization
  watercolor(p, w, h) {
    const out = new Uint8ClampedArray(p);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4; let avgR = 0, avgG = 0, avgB = 0, cnt = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const ni = ((y + dy) * w + (x + dx)) * 4;
        const diff = Math.abs(p[i] - p[ni]) + Math.abs(p[i + 1] - p[ni + 1]) + Math.abs(p[i + 2] - p[ni + 2]);
        if (diff < 120) { avgR += p[ni]; avgG += p[ni + 1]; avgB += p[ni + 2]; cnt++; }
      }
      if (cnt > 0) {
        const q = 8;
        out[i] = Math.round(Math.round(avgR / cnt / q) * q);
        out[i + 1] = Math.round(Math.round(avgG / cnt / q) * q);
        out[i + 2] = Math.round(Math.round(avgB / cnt / q) * q);
      }
    }
    return out;
  }
};

/* ------------------------------------------------------------
   PLCompute — heavy analysis/segmentation kernels.
   Each takes (pixels, width, height, params) and returns plain
   transferable results ({mask: ArrayBuffer} / {bbox} / pixels).
   Runs in worker.js off-thread; also used as the sync fallback.
   ------------------------------------------------------------ */
function _hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6; else if (mx === g) h = ((b - r) / d + 2) / 6; else h = ((r - g) / d + 4) / 6; } return [h, s, l]; }

export const PLCompute = {
  // Magic Wand: 4-connected flood fill with RGB tolerance.
  // params {x, y, tolerance} -> {mask, count, minX, minY, maxX, maxY}
  wand(p, w, h, params) {
    const startX = params.x, startY = params.y, tolerance = params.tolerance || 32;
    if (startX < 0 || startX >= w || startY < 0 || startY >= h) return null;
    const si = (startY * w + startX) * 4;
    const targetR = p[si], targetG = p[si + 1], targetB = p[si + 2];
    const mask = new Uint8Array(w * h);
    const stack = [[startX, startY]];
    let minX = w, minY = h, maxX = 0, maxY = 0, count = 0;
    while (stack.length > 0) {
      const [x, y] = stack.pop();
      if (x < 0 || x >= w || y < 0 || y >= h) continue;
      const idx = y * w + x;
      if (mask[idx]) continue;
      const pi = idx * 4;
      const dist = Math.abs(p[pi] - targetR) + Math.abs(p[pi + 1] - targetG) + Math.abs(p[pi + 2] - targetB);
      if (dist > tolerance * 3) continue;
      mask[idx] = 255; count++;
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      if (count > 500000) break; // safety limit
    }
    return { mask: mask.buffer, count, minX, minY, maxX, maxY };
  },

  // AI subject: border-background saliency + edge contrast,
  // keeps only the largest connected component -> {mask} or null
  subject(p, w, h) {
    let bgR = 0, bgG = 0, bgB = 0, bn = 0; const bw = 8;
    for (let x = 0; x < w; x += 2) {
      for (let b = 0; b < bw; b++) { const i = (b * w + x) * 4; if (p[i + 3] > 0) { bgR += p[i]; bgG += p[i + 1]; bgB += p[i + 2]; bn++; } }
      for (let b = 0; b < bw; b++) { const i = ((h - 1 - b) * w + x) * 4; if (p[i + 3] > 0) { bgR += p[i]; bgG += p[i + 1]; bgB += p[i + 2]; bn++; } }
    }
    if (bn === 0) return null; bgR /= bn; bgG /= bn; bgB /= bn;
    const sal = new Float32Array(w * h), gray = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) { const o = i * 4; if (p[o + 3] === 0) { gray[i] = 0; continue; } gray[i] = 0.299 * p[o] + 0.587 * p[o + 1] + 0.114 * p[o + 2]; }
    let maxSal = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, o = i * 4; if (p[o + 3] === 0) { sal[i] = 0; continue; }
      const bgDist = Math.abs(p[o] - bgR) + Math.abs(p[o + 1] - bgG) + Math.abs(p[o + 2] - bgB);
      let edge = 0; if (x > 0 && x < w - 1 && y > 0 && y < h - 1) edge = Math.abs(gray[i + 1] - gray[i - 1]) + Math.abs(gray[i + w] - gray[i - w]);
      sal[i] = bgDist + edge * 1.5; if (sal[i] > maxSal) maxSal = sal[i];
    }
    if (maxSal === 0) return null;
    const thresh = maxSal * 0.35;
    const bin = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) if (sal[i] > thresh) bin[i] = 1;
    // Largest connected component only
    const visited = new Uint8Array(w * h); let bestStart = -1, bestCount = 0;
    for (let i = 0; i < w * h; i++) {
      if (bin[i] === 0 || visited[i]) continue;
      const stack = [i]; let cnt = 0;
      while (stack.length) { const c = stack.pop(); if (visited[c]) continue; visited[c] = 1;
        if (bin[c] === 0) continue; cnt++;
        const cx = c % w, cy = (c / w) | 0;
        if (cx > 0 && !visited[c - 1]) stack.push(c - 1); if (cx < w - 1 && !visited[c + 1]) stack.push(c + 1);
        if (cy > 0 && !visited[c - w]) stack.push(c - w); if (cy < h - 1 && !visited[c + w]) stack.push(c + w); }
      if (cnt > bestCount) { bestCount = cnt; bestStart = i; }
    }
    const finalMask = new Uint8Array(w * h);
    if (bestStart >= 0) {
      const v2 = new Uint8Array(w * h); const st = [bestStart];
      while (st.length) { const c = st.pop(); if (v2[c]) continue; v2[c] = 1;
        if (bin[c] === 0) continue; finalMask[c] = 255;
        const cx = c % w, cy = (c / w) | 0;
        if (cx > 0 && !v2[c - 1]) st.push(c - 1); if (cx < w - 1 && !v2[c + 1]) st.push(c + 1);
        if (cy > 0 && !v2[c - w]) st.push(c - w); if (cy < h - 1 && !v2[c + w]) st.push(c + w); }
    }
    return { mask: finalMask.buffer };
  },

  // AI sky: blue hue / bright low-sat gradient weighted toward the
  // top of the frame -> {mask} (0..255 weighted)
  sky(p, w, h) {
    const mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, o = i * 4; if (p[o + 3] === 0) continue;
      const hsl = _hsl(p[o], p[o + 1], p[o + 2]);
      const topWeight = 1 - (y / h) * 0.6;
      const isBlueSky = hsl[0] > 0.55 && hsl[0] < 0.72 && hsl[2] > 0.45;
      const isBrightGrad = hsl[2] > 0.7 && hsl[1] < 0.2;
      if ((isBlueSky || isBrightGrad) && topWeight > 0.3) mask[i] = Math.round(255 * topWeight);
    }
    return { mask: mask.buffer };
  },

  // Face detect: YCbCr skin-chroma rules + largest cluster
  // -> {bbox:{minX,minY,maxX,maxY}, count} or null
  face(p, w, h) {
    const skin = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, o = i * 4; if (p[o + 3] === 0) continue;
      const r = p[o], g = p[o + 1], b = p[o + 2];
      const Y = 0.299 * r + 0.587 * g + 0.114 * b;
      const cb = 128 - 0.169 * r - 0.331 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.419 * g - 0.081 * b;
      if (Y > 60 && cb > 77 && cb < 135 && cr > 133 && cr < 180 && r > g && g > b - 10) skin[i] = 1;
    }
    const visited = new Uint8Array(w * h); let bestComp = null, bestCount = 0;
    for (let i = 0; i < w * h; i++) {
      if (skin[i] === 0 || visited[i]) continue;
      const stack = [i]; const comp = [];
      while (stack.length) { const c = stack.pop(); if (visited[c]) continue; visited[c] = 1;
        if (skin[c] === 0) continue; comp.push(c);
        const cx = c % w, cy = (c / w) | 0;
        if (cx > 0 && !visited[c - 1]) stack.push(c - 1); if (cx < w - 1 && !visited[c + 1]) stack.push(c + 1);
        if (cy > 0 && !visited[c - w]) stack.push(c - w); if (cy < h - 1 && !visited[c + w]) stack.push(c + w); }
      if (comp.length > bestCount) { bestCount = comp.length; bestComp = comp; }
    }
    if (!bestComp || bestCount < 50) return null;
    let minX = w, maxX = 0, minY = h, maxY = 0;
    bestComp.forEach(i => { const x = i % w, y = (i / w) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; });
    return { bbox: { minX, minY, maxX, maxY }, count: bestCount };
  },

  // Diffusion inpainting: iteratively fill masked pixels from the
  // nearest unmasked neighbors. params {maskBuffer} -> {buffer}
  inpaint(p, w, h, params) {
    const mask = new Uint8Array(params.maskBuffer);
    for (let pass = 0; pass < 60; pass++) {
      const newP = new Uint8ClampedArray(p); const filled = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (mask[i] === 0) continue;
        let sr = 0, sg = 0, sb = 0, sa = 0, n = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const ni = ny * w + nx; if (mask[ni] !== 0) continue;
          const o = ni * 4; if (p[o + 3] === 0) continue; sr += p[o]; sg += p[o + 1]; sb += p[o + 2]; sa += p[o + 3]; n++;
        }
        if (n > 0) { const o = i * 4; newP[o] = sr / n; newP[o + 1] = sg / n; newP[o + 2] = sb / n; newP[o + 3] = sa / n; filled.push(i); }
      }
      if (filled.length === 0) break;
      filled.forEach(i => { mask[i] = 0; const o = i * 4; p[o] = newP[o]; p[o + 1] = newP[o + 1]; p[o + 2] = newP[o + 2]; p[o + 3] = newP[o + 3]; });
    }
    return { buffer: p.buffer, width: w, height: h };
  }
};

/* ------------------------------------------------------------
   Web Worker client — one shared module worker, job-map based so
   filters and AI tasks can be in flight concurrently. Zero-copy
   ArrayBuffer transfers in both directions.
   ------------------------------------------------------------ */
export function getPLWorker() {
  if (typeof PL_FILE_MODE !== 'undefined' && PL_FILE_MODE) return null; // file:// — workers blocked, callers use sync fallback
  if (plWorker) return plWorker;
  if (typeof Worker === 'undefined') return null;
  try {
    plWorker = new Worker('worker.js', { type: 'module' });
    if (!plWorkerJobs) plWorkerJobs = new Map();
    plWorker.onmessage = function (e) {
      const d = e.data; if (!d) return;
      const cb = plWorkerJobs.get(d.id);
      if (!cb) return;
      plWorkerJobs.delete(d.id);
      cb(d);
    };
    plWorker.onerror = function () {
      // Worker is dead — fail every pending job so callers can
      // fall back to the synchronous main-thread path.
      plWorker = null;
      if (plWorkerJobs) { plWorkerJobs.forEach(cb => { try { cb({ error: 'worker error' }); } catch (e) { } }); plWorkerJobs.clear(); }
    };
  } catch (err) { plWorker = null; }
  return plWorker;
}

// Post a job; cb(result) receives the worker reply (or {error}).
// Returns false when no worker is available at all.
export function postPLJob(payload, transfers, cb) {
  const w = getPLWorker();
  if (!w) return false;
  if (!plWorkerJobs) plWorkerJobs = new Map();
  const id = ++plJobId;
  plWorkerJobs.set(id, cb);
  try { w.postMessage(Object.assign({ id }, payload), transfers || []); }
  catch (err) { plWorkerJobs.delete(id); cb({ error: String(err) }); }
  return true;
}

/* ------------------------------------------------------------
   Filter entry points
   ------------------------------------------------------------ */
export function applyFilter(type){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(l.locked)return toast('Layer locked');
  const w=l.canvas.width,h=l.canvas.height;
  if(type==='gaussianBlur'){
    // GPU-accelerated via canvas filter
    const d=l.ctx.getImageData(0,0,w,h);const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const tc=tmp.getContext('2d');tc.putImageData(d,0,0);l.ctx.filter='blur(4px)';l.ctx.drawImage(tmp,0,0);l.ctx.filter='none';
  }else if(type==='bloom'){
    // GPU-accelerated via canvas filter
    const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const tc=tmp.getContext('2d');tc.filter='blur(8px) brightness(1.5)';tc.drawImage(l.canvas,0,0);tc.filter='none';
    l.ctx.globalCompositeOperation='screen';l.ctx.globalAlpha=0.4;l.ctx.drawImage(tmp,0,0);l.ctx.globalCompositeOperation='source-over';l.ctx.globalAlpha=1;
  }else if(type==='gpuEnhance'){
    webGLEnhance(l);
  }else if(typeof PLFilters[type]==='function'){
    // CPU kernels live in this module (shared with the Web Worker)
    const d=l.ctx.getImageData(0,0,w,h);
    const out=PLFilters[type](d.data,w,h);
    l.ctx.putImageData(new ImageData(out,w,h),0,0);
  }else{
    return toast('Unknown filter: '+type);
  }
  renderAllLayers();saveHistory();toast('Filter: '+type);
}

// Heavy CPU filters run off the main thread in worker.js; falls
// back to the synchronous path when the worker is unavailable.
export function applyFilterAsync(type){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l)return;
  if(l.locked)return toast('Layer locked');
  // Not a worker-eligible kernel -> run synchronously
  if(WORKER_FILTERS.indexOf(type)===-1){applyFilter(type);return;}
  const width=l.canvas.width,height=l.canvas.height;
  const d=l.ctx.getImageData(0,0,width,height);
  // Copy so we can transfer ownership to the worker without detaching the live ImageData
  const buffer=d.data.buffer.slice(0);
  const done=res=>{
    if(res.error){applyFilter(type);return;}
    try{
      const out=new Uint8ClampedArray(res.buffer);
      l.ctx.putImageData(new ImageData(out,res.width,res.height),0,0);
      renderAllLayers();saveHistory();toast('Filter: '+type+' (worker)');
    }catch(err){applyFilter(type);}
  };
  if(!postPLJob({kind:'filter',type,buffer,width,height},[buffer],done)){applyFilter(type);return;}
  toast('Processing '+type+' in Web Worker…');
}

export function webGLEnhance(l){
  const w=l.canvas.width,h=l.canvas.height;
  try{
    if(!glCanvas){glCanvas=document.createElement('canvas');}
    glCanvas.width=w;glCanvas.height=h;
    const gl=glCanvas.getContext('webgl',{preserveDrawingBuffer:true});
    if(!gl)throw new Error('No WebGL');
    const vs=`attribute vec2 aPos;varying vec2 vUv;void main(){vUv=aPos*0.5+0.5;vUv.y=1.0-vUv.y;gl_Position=vec4(aPos,0.0,1.0);}`;
    const fs=`precision mediump float;varying vec2 vUv;uniform sampler2D uTex;uniform vec2 uTexel;
      void main(){
        vec4 c=texture2D(uTex,vUv);
        // 3x3 unsharp sharpen kernel (GPU)
        vec4 blur=(texture2D(uTex,vUv+vec2(uTexel.x,0.0))+texture2D(uTex,vUv-vec2(uTexel.x,0.0))+texture2D(uTex,vUv+vec2(0.0,uTexel.y))+texture2D(uTex,vUv-vec2(0.0,uTexel.y)))*0.25;
        vec4 sharp=c+(c-blur)*0.6;
        // contrast + saturation boost
        sharp.rgb=(sharp.rgb-0.5)*1.12+0.5;
        float lum=dot(sharp.rgb,vec3(0.299,0.587,0.114));
        sharp.rgb=mix(vec3(lum),sharp.rgb,1.15);
        gl_FragColor=vec4(clamp(sharp.rgb,0.0,1.0),c.a);
      }`;
    function compile(src,type){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('Shader: '+gl.getShaderInfoLog(s));return s;}
    const prog=gl.createProgram();
    gl.attachShader(prog,compile(vs,gl.VERTEX_SHADER));gl.attachShader(prog,compile(fs,gl.FRAGMENT_SHADER));
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('Link fail');
    gl.useProgram(prog);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(prog,'aPos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,l.canvas);
    gl.uniform1i(gl.getUniformLocation(prog,'uTex'),0);
    gl.uniform2f(gl.getUniformLocation(prog,'uTexel'),1/w,1/h);
    gl.viewport(0,0,w,h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    const px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
    l.ctx.putImageData(new ImageData(px,w,h),0,0);
    toast('GPU enhance (WebGL)');
  }catch(err){
    // CPU fallback: simple sharpen + saturate
    const d=getSafeImageData(l.ctx,w,h);if(!d)return;const p=d.data;
    const orig=new Uint8ClampedArray(p);
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;
      for(let c=0;c<3;c++){
        const blur=(orig[i-4+c]+orig[i+4+c]+orig[((y-1)*w+x)*4+c]+orig[((y+1)*w+x)*4+c])/4;
        p[i+c]=Math.max(0,Math.min(255,orig[i+c]+(orig[i+c]-blur)*0.6));}
      const lum=0.299*p[i]+0.587*p[i+1]+0.114*p[i+2];
      for(let c=0;c<3;c++)p[i+c]=Math.max(0,Math.min(255,lum+(p[i+c]-lum)*1.15));}
    l.ctx.putImageData(d,0,0);toast('CPU enhance (fallback)');
  }
}

export function applyDigicamFilter(){
  if(!imageLoaded)return toast('Load an image first');
  const l = layers[activeLayer];
  if(l.locked) return toast('Layer locked');
  
  // Set global adjustments to mimic CCD blown out look
  settings.contrast = 125;
  settings.saturation = 110;
  settings.temperature = -8;
  settings.chromAbr = 4;
  settings.grain = 6;
  settings.vignette = 12;

  const d = getSafeImageData(l.ctx, l.canvas.width, l.canvas.height);
  if(!d) return;
  const p = d.data;
  
  // Crunch blacks, lift highlights for classic point-and-shoot flash look
  for(let i=0; i<p.length; i+=4){
      p[i] = Math.min(255, p[i] * 1.15); // R
      p[i+1] = Math.min(255, p[i+1] * 1.05); // G
      p[i+2] = Math.min(255, p[i+2] * 1.25); // B
  }
  l.ctx.putImageData(d,0,0);

  // Add Retro Orange Date Stamp
  l.ctx.save();
  const fontSize = Math.max(16, Math.floor(l.canvas.height * 0.04));
  l.ctx.font = `bold ${fontSize}px "Courier New", monospace`;
  l.ctx.fillStyle = '#ff8800'; // Classic digital orange
  l.ctx.shadowColor = 'rgba(0,0,0,0.8)';
  l.ctx.shadowBlur = 4;
  l.ctx.shadowOffsetX = 2;
  l.ctx.shadowOffsetY = 2;
  
  const today = new Date();
  const yr = today.getFullYear().toString().substring(2);
  const mo = (today.getMonth()+1).toString().padStart(2, '0');
  const da = today.getDate().toString().padStart(2, '0');
  const dateStr = `'${yr} ${mo} ${da}`;
  
  l.ctx.fillText(dateStr, l.canvas.width * 0.75, l.canvas.height * 0.95);
  l.ctx.restore();
  
  // Update sliders to match programmatic change
  ['contrast', 'saturation', 'grain', 'chromAbr', 'vignette'].forEach(k=>{
      const el=$(k); if(el) el.value=settings[k];
      const v=$('v_'+k); if(v) v.textContent=settings[k];
  });

  renderAllLayers();
  saveHistory();
  toast('Y2K Digicam Filter Applied');
}

export function applyGlitchEffect() {
  if(!imageLoaded)return toast('Load an image first');
  const l = layers[activeLayer];
  if(l.locked) return toast('Layer locked');
  
  const d = getSafeImageData(l.ctx, l.canvas.width, l.canvas.height);
  if(!d) return;
  const p = d.data, w = l.canvas.width, h = l.canvas.height;
  const out = new Uint8ClampedArray(p);

  const maxShift = Math.max(12, Math.floor(w * 0.05)); // 5% width displacement
  
  for (let y = 0; y < h; y++) {
      // Create horizontal block displacements (~20% of rows shift)
      let rowShift = Math.random() > 0.8 ? (Math.random() * maxShift * 2 - maxShift) : 0;
      for (let x = 0; x < w; x++) {
          const srcX = Math.min(w - 1, Math.max(0, Math.floor(x + rowShift)));
          const i = (y * w + x) * 4;
          const srcI = (y * w + srcX) * 4;
          
          // Split RGB Channels across displacement
          out[i] = p[srcI];         // Red channel gets shifted
          out[i+1] = p[i+1];        // Green channel stays normal
          out[i+2] = p[srcI+2];     // Blue channel shifted differently
          out[i+3] = p[i+3];
      }
  }
  l.ctx.putImageData(new ImageData(out, w, h), 0, 0);
  renderAllLayers(); 
  saveHistory(); 
  toast('Glitch Effect Applied');
}

export function openY2KSettings(){
  openModal('<h2>📷 Y2K Digicam Settings</h2><div class="ctrl"><label>Color Depth <span class="val" id="v_y2kDepth">5</span> bits</label><input type="range" id="y2kDepth" min="2" max="8" value="5" oninput="$(\'v_y2kDepth\').textContent=this.value"></div><div class="ctrl"><label>Noise <span class="val" id="v_y2kNoise">18</span></label><input type="range" id="y2kNoise" min="0" max="50" value="18" oninput="$(\'v_y2kNoise\').textContent=this.value"></div><div class="ctrl"><label>Chromatic Shift <span class="val" id="v_y2kChrom">3</span></label><input type="range" id="y2kChrom" min="0" max="10" value="3" oninput="$(\'v_y2kChrom\').textContent=this.value"></div><div class="ctrl"><label>Vignette <span class="val" id="v_y2kVig">15</span></label><input type="range" id="y2kVig" min="0" max="50" value="15" oninput="$(\'v_y2kVig\').textContent=this.value"></div><label style="font-size:11px;color:var(--t2);display:flex;align-items:center;gap:6px;cursor:pointer;margin-top:4px"><input type="checkbox" id="y2kDate" checked> Date Stamp</label><label style="font-size:11px;color:var(--t2);display:flex;align-items:center;gap:6px;cursor:pointer;margin-top:4px"><input type="checkbox" id="y2kBlown" checked> Blown Highlights</label><label style="font-size:11px;color:var(--t2);display:flex;align-items:center;gap:6px;cursor:pointer;margin-top:4px"><input type="checkbox" id="y2kFlash" checked> Flash Warmth</label><button class="btn btn-primary" onclick="applyY2KFromSettings()" style="margin-top:12px">Apply Y2K Filter</button><button class="btn" onclick="applyDigicamFilter();closeModal()" style="margin-top:4px">Quick Digicam</button><button class="btn" onclick="closeModal()" style="margin-top:4px">Cancel</button>');
}

export function applyY2KFromSettings(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l||l.locked)return toast('Layer is locked');
  const depth=+($('y2kDepth')?.value||5),noiseAmt=+($('y2kNoise')?.value||18),chromShift=+($('y2kChrom')?.value||3),vigAmt=+($('y2kVig')?.value||15);
  const showDate=$('y2kDate')?.checked!==false,blownHL=$('y2kBlown')?.checked!==false,flashWarm=$('y2kFlash')?.checked!==false;
  toast('Y2K Digicam: processing...');closeModal();
  setTimeout(function(){
    const d=getSafeImageData(l.ctx,l.canvas.width,l.canvas.height);if(!d)return;
    const p=d.data,W=l.canvas.width,H=l.canvas.height,levels=1<<depth,step=255/(levels-1);
    const cLUT=new Uint8Array(256);for(let v=0;v<256;v++){let t=v/255;t=t*t*(3-2*t);t=t*1.15-0.07;cLUT[v]=Math.max(0,Math.min(255,Math.round(t*255)));}
    for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;
      for(let c=0;c<3;c++)p[i+c]=cLUT[p[i+c]];
      if(blownHL&&p[i]>200)p[i]=Math.min(255,p[i]+30);
      if(flashWarm){const cx=W/2,cy=H*0.4,px=i/4%W,py=Math.floor(i/4/W),dist=Math.sqrt((px-cx)**2+(py-cy)**2)/(Math.sqrt(cx*cx+cy*cy));const warmth=Math.max(0,(1-dist)*0.15);p[i]=Math.min(255,p[i]+warmth*40);p[i+1]=Math.min(255,p[i+1]+warmth*15);}
      p[i]=Math.round(Math.round(p[i]/step)*step);p[i+1]=Math.round(Math.round(p[i+1]/step)*step);p[i+2]=Math.round(Math.round(p[i+2]/step)*step);
      const noise=(Math.random()-0.5)*noiseAmt;p[i]+=noise;p[i+1]+=noise;p[i+2]+=noise;
    }
    if(chromShift>0){const copy=new Uint8ClampedArray(p);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;p[i]=copy[(y*W+Math.min(x+chromShift,W-1))*4];p[i+2]=copy[(y*W+Math.max(x-chromShift,0))*4+2];}}
    l.ctx.putImageData(d,0,0);
    if(vigAmt>0){let g=l.ctx.createRadialGradient(W/2,H/2,W/4,W/2,H/2,W/1.2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+vigAmt/100+')');l.ctx.fillStyle=g;l.ctx.fillRect(0,0,W,H);}
    if(showDate){l.ctx.save();const fs=Math.max(16,Math.floor(H*0.04));l.ctx.font='bold '+fs+'px "Courier New",monospace';l.ctx.fillStyle='#FF8C00';l.ctx.shadowColor='rgba(0,0,0,0.5)';l.ctx.shadowBlur=3;l.ctx.shadowOffsetX=1;l.ctx.shadowOffsetY=1;
      const now=new Date(),mo=String(now.getMonth()+1).padStart(2,'0'),day=String(now.getDate()).padStart(2,'0'),yr=String(now.getFullYear()).slice(2);
      l.ctx.fillText('[ '+mo+' '+day+' \' '+yr+' ]',W*0.62,H*0.95);l.ctx.restore();}
    renderAllLayers();saveHistory();toast('Y2K Digicam applied');
  },50);
}
