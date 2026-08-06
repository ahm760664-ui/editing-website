/* ============================================================
   ProLens Studio — worker.js (module Web Worker)
   Runs the heavy pixel work OFF the UI thread so high-resolution
   images never freeze the interface:
     • kind:'filter'  -> PLFilters color/style kernels
     • kind:'compute' -> PLCompute analysis tasks (magic-wand
       flood fill, AI subject/sky segmentation, face detection,
       diffusion inpainting)
   Imports the exact same kernels as the main-thread fallback in
   filters.js, so results are identical either way. Buffers are
   transferred zero-copy in both directions.
   ============================================================ */
import { PLFilters, PLCompute } from './filters.js';

self.onmessage = function (e) {
  const d = e.data || {};
  try {
    if (d.kind === 'compute') {
      if (typeof PLCompute[d.type] !== 'function') {
        self.postMessage({ id: d.id, error: 'Unknown task: ' + d.type });
        return;
      }
      const p = new Uint8ClampedArray(d.buffer);
      const params = Object.assign({}, d.params || {}, { maskBuffer: d.maskBuffer });
      const r = PLCompute[d.type](p, d.width, d.height, params) || {};
      const transfers = [];
      if (r.buffer) transfers.push(r.buffer);
      if (r.mask) transfers.push(r.mask);
      self.postMessage(Object.assign({ id: d.id }, r), transfers);
    } else {
      if (typeof PLFilters[d.type] !== 'function') {
        self.postMessage({ id: d.id, error: 'Unknown filter: ' + d.type });
        return;
      }
      const p = new Uint8ClampedArray(d.buffer);
      const out = PLFilters[d.type](p, d.width, d.height);
      self.postMessage({ id: d.id, buffer: out.buffer, width: d.width, height: d.height }, [out.buffer]);
    }
  } catch (err) {
    self.postMessage({ id: d.id, error: String(err && err.message || err) });
  }
};
