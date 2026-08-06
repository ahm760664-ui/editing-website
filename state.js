/* ============================================================
   ProLens Studio — state.js (ES module)
   Single owner of all shared application state. Every mutable
   variable is published on globalThis so the engine / tools /
   filters / ai / ui modules share one live state object without
   circular-import problems. DOM refs are resolved here; module
   scripts are deferred, so the DOM is already parsed.
   ============================================================ */

globalThis.$ = id => document.getElementById(id);

// ===== DOM REFS =====
globalThis.canvas = $('canvas');
globalThis.ctx = canvas.getContext('2d', { willReadFrequently: true });
globalThis.navCanvas = $('navCanvas');
globalThis.navCtx = navCanvas ? navCanvas.getContext('2d') : null;
globalThis.pathCvs = $('pathCanvas');
globalThis.pathCtx = pathCvs ? pathCvs.getContext('2d') : null;

// ===== IMAGE / DOCUMENT =====
globalThis.originalImage = null;
globalThis.imageLoaded = false;
globalThis.rotation = 0;
globalThis.flipped = false;
globalThis.flippedV = false;

// ===== LAYERS =====
globalThis.layers = [];
globalThis.activeLayer = 0;
globalThis.rendering = false;

// ===== VIEWPORT =====
globalThis.zoomLevel = 1;
globalThis.panX = 0;
globalThis.panY = 0;
globalThis.isPanning = false;
globalThis.lastMX = 0;
globalThis.lastMY = 0;
globalThis.spacePressed = false;
globalThis.showGuides = false;
globalThis.showNav = true;
globalThis.overlayType = null;

// ===== TOOLS =====
globalThis.currentTool = 'move';
globalThis.drawing = false;
globalThis.beforeAfter = false;
globalThis.fgColor = '#ffffff';
globalThis.bgColor = '#000000';
globalThis.brushSizeValue = 30;
globalThis.brushOpacityVal = 100;
globalThis.brushHardness = 100;
globalThis.brushFlow = 100;

// ===== CROP =====
globalThis.cropMode = false;
globalThis.cropRatio = null;
globalThis.cropArea = { x: 0, y: 0, width: 0, height: 0 };

// ===== SELECTION =====
globalThis.selectionActive = false;
globalThis.featherAmount = 0;
globalThis.selectionMask = null; // Uint8Array(w*h) — 255=selected, 0=not selected
globalThis.magneticActive = false;
globalThis.magneticPoints = [];

// ===== CLONE / HEAL =====
globalThis.cloneSource = null;   // {x,y} real clone/heal sampling source
globalThis.lastCloneDst = null;

// ===== TONE CURVE =====
globalThis.curveCanvas = $('curveCanvas');
globalThis.curvePoints = [{ x: 0, y: 0 }, { x: 255, y: 255 }];
globalThis.curveDragging = -1;

// ===== VECTOR PATHS =====
globalThis.vectorPaths = [];
globalThis.activePath = -1;
globalThis.currentPathPoints = [];

// ===== LIQUIFY =====
globalThis.liqMode = 'push';
globalThis.liqSize = 50;
globalThis.liqPressure = 50;
globalThis.liqVectors = null;

// ===== HISTORY / SNAPSHOTS / AUTOSAVE =====
globalThis.undoHistory = []; // "history" collides with the read-only window.history
globalThis.historyIndex = -1;
globalThis.snapshots = [];
globalThis.autoSaveTimer = null;

// ===== ADJUSTMENT SETTINGS =====
globalThis.settings = { brightness: 100, contrast: 100, saturation: 100, exposure: 0, temperature: 0, tint: 0, vibrance: 0, hslHue: 0, highlights: 0, shadows: 0, whites: 0, blacks: 0, clarity: 0, sharpness: 0, texture: 0, dehaze: 0, noiseReduction: 0, vignette: 0, grain: 0, splitHue: 0, splitBal: 0, chromAbr: 0, perspective: 0, straighten: 0, geometry: 0 };

// ===== EXPORT DIALOG =====
globalThis.exportFmt = 'png';
globalThis.exportDPI = 150;

// ===== WEBGL GPU PIPELINE =====
globalThis.glProgram = null;
globalThis.glCanvas = null;

// ===== WEB WORKER PIPELINE =====
// Heavy CPU kernels/tasks run off the main thread in worker.js.
globalThis.WORKER_FILTERS = ['motionBlur', 'hdr', 'bw', 'vintage', 'cyberpunk', 'oilPaint', 'pencilSketch', 'watercolor'];
globalThis.WORKER_TASKS = ['wand', 'subject', 'sky', 'face', 'inpaint'];
globalThis.plWorker = null;
globalThis.plWorkerJobs = null; // Map<jobId, callback> (created lazily)
globalThis.plJobId = 0;

// ===== NEURAL ML (Transformers.js / MODNet) =====
globalThis.plTransformers = null;

export {};
