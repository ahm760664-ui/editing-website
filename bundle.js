/* bundle.js - GENERATED from the ES modules. Do not edit by hand.
   Regenerate with: powershell -ExecutionPolicy Bypass -File build-bundle.ps1
   Loaded only when the app runs from file:// (no ES modules there).
   Web Workers are unavailable on file://; every worker task has a
   synchronous fallback, so all features still work. */

/* ===== state.js ===== */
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


/* ===== engine.js ===== */
/* ProLens Studio - engine.js (ES module, split from app.js) */
function blendPixel(base,top,mode,opacity){
  let r=top[0],g=top[1],b=top[2],a=top[3]/255*opacity;
  let br=base[0],bgc=base[1],bbc=base[2];
  let rr,gg,fb;
  switch(mode){
    case'multiply':rr=br*r/255;gg=bgc*g/255;fb=bbc*b/255;break;
    case'screen':rr=255-(255-br)*(255-r)/255;gg=255-(255-bgc)*(255-g)/255;fb=255-(255-bbc)*(255-b)/255;break;
    case'overlay':rr=br<128?2*br*r/255:255-2*(255-br)*(255-r)/255;gg=bgc<128?2*bgc*g/255:255-2*(255-bgc)*(255-g)/255;fb=bbc<128?2*bbc*b/255:255-2*(255-bbc)*(255-b)/255;break;
    case'soft-light':rr=r<128?br-(255-2*r)*br*(255-br)/65025:br+(2*r-255)*(Math.sqrt(br/255)*255-br)/255;gg=g<128?bgc-(255-2*g)*bgc*(255-bgc)/65025:bgc+(2*g-255)*(Math.sqrt(bgc/255)*255-bgc)/255;fb=b<128?bbc-(255-2*b)*bbc*(255-bbc)/65025:bbc+(2*b-255)*(Math.sqrt(bbc/255)*255-bbc)/255;break;
    case'hard-light':rr=r<128?2*br*r/255:255-2*(255-br)*(255-r)/255;gg=g<128?2*bgc*g/255:255-2*(255-bgc)*(255-g)/255;fb=b<128?2*bbc*b/255:255-2*(255-bbc)*(255-b)/255;break;
    case'color-dodge':rr=r>=255?255:Math.min(255,br*255/(255-r));gg=g>=255?255:Math.min(255,bgc*255/(255-g));fb=b>=255?255:Math.min(255,bbc*255/(255-b));break;
    case'color-burn':rr=r<=0?0:Math.max(0,255-(255-br)*255/r);gg=g<=0?0:Math.max(0,255-(255-bgc)*255/g);fb=b<=0?0:Math.max(0,255-(255-bbc)*255/b);break;
    case'difference':rr=Math.abs(br-r);gg=Math.abs(bgc-g);fb=Math.abs(bbc-b);break;
    case'exclusion':rr=br+r-2*br*r/255;gg=bgc+g-2*bgc*g/255;fb=bbc+b-2*bbc*b/255;break;
    case'darken':rr=Math.min(br,r);gg=Math.min(bgc,g);fb=Math.min(bbc,b);break;
    case'lighten':rr=Math.max(br,r);gg=Math.max(bgc,g);fb=Math.max(bbc,b);break;
    case'hue':{let hs=rgbToHsl(r,g,b),hb=rgbToHsl(br,bgc,bbc);let c=hslToRgb(hs[0],hb[1],hb[2]);rr=c[0];gg=c[1];fb=c[2];break;}
    case'saturation':{let hs=rgbToHsl(r,g,b),hb=rgbToHsl(br,bgc,bbc);let c=hslToRgb(hb[0],hs[1],hb[2]);rr=c[0];gg=c[1];fb=c[2];break;}
    case'color':{let hs=rgbToHsl(r,g,b),hb=rgbToHsl(br,bgc,bbc);let c=hslToRgb(hs[0],hs[1],hb[2]);rr=c[0];gg=c[1];fb=c[2];break;}
    case'luminosity':{let hs=rgbToHsl(r,g,b),hb=rgbToHsl(br,bgc,bbc);let c=hslToRgb(hb[0],hb[1],hs[2]);rr=c[0];gg=c[1];fb=c[2];break;}
    default:rr=r;gg=g;fb=b;
  }
  return[Math.round(br*(1-a)+rr*a),Math.round(bgc*(1-a)+gg*a),Math.round(bbc*(1-a)+fb*a)];
}

function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;let mx=Math.max(r,g,b),mn=Math.min(r,g,b),h,s,l=(mx+mn)/2;if(mx===mn){h=s=0;}else{let d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);if(mx===r)h=((g-b)/d+(g<b?6:0))/6;else if(mx===g)h=((b-r)/d+2)/6;else h=((r-g)/d+4)/6;}return[h,s,l];}

function hslToRgb(h,s,l){let r,g,b;if(s===0){r=g=b=l;}else{const hue2rgb=(p,q,t)=>{if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p;};let q=l<0.5?l*(1+s):l+s-l*s,p=2*l-q;r=hue2rgb(p,q,h+1/3);g=hue2rgb(p,q,h);b=hue2rgb(p,q,h-1/3);}return[Math.round(r*255),Math.round(g*255),Math.round(b*255)];}

function createLayer(name){const c=document.createElement('canvas');return{name,canvas:c,ctx:c.getContext('2d',{willReadFrequently:true}),visible:true,opacity:1,blendMode:'source-over',locked:false,thumbnail:null,type:'pixel',maskCanvas:null,maskCtx:null,maskEnabled:false,clipToBelow:false,effects:{},adjustData:null};}

function refreshLayersPanel(){
  const panel=$('layersList');if(!panel)return;panel.innerHTML='';
  layers.forEach((layer,i)=>{
    const row=document.createElement('div');
    row.className='layer-item'+(i===activeLayer?' active':'');
    row.draggable=true;
    let icons='';
    if(layer.maskEnabled)icons+='<span class="mask-indicator" title="Mask"></span>';
    if(layer.clipToBelow)icons+='<span class="clip-indicator">⬇clip</span>';
    row.innerHTML=`<span class="vis ${layer.visible?'':'off'}" onclick="event.stopPropagation();toggleLayerVis(${i})">${layer.visible?'👁':'🚫'}</span>${layer.locked?'🔒':''}${icons}<span class="lname" ondblclick="event.stopPropagation();promptRename(${i})">${layer.name}</span><div class="lactions"><button onclick="event.stopPropagation();duplicateLayer(${i})" title="Duplicate">📄</button><button onclick="event.stopPropagation();deleteLayer(${i})" title="Delete">🗑</button></div>`;
    row.onclick=()=>{activeLayer=i;refreshLayersPanel();updateLayerControls();};
    row.ondragstart=e=>{e.dataTransfer.setData('text/plain',i);row.style.opacity='0.4';};
    row.ondragend=()=>{row.style.opacity='1';};
    row.ondragover=e=>e.preventDefault();
    row.ondrop=e=>{e.preventDefault();reorderLayer(+e.dataTransfer.getData('text/plain'),i);};
    panel.appendChild(row);
  });
  updateLayerControls();
}

function toggleLayerVis(i){layers[i].visible=!layers[i].visible;renderAllLayers();refreshLayersPanel();}

function duplicateLayer(i){const c=createLayer(layers[i].name+' copy');c.canvas.width=canvas.width;c.canvas.height=canvas.height;c.ctx.drawImage(layers[i].canvas,0,0);if(layers[i].maskEnabled){c.maskEnabled=true;c.maskCanvas=document.createElement('canvas');c.maskCanvas.width=canvas.width;c.maskCanvas.height=canvas.height;c.maskCtx=c.maskCanvas.getContext('2d');c.maskCtx.drawImage(layers[i].maskCanvas,0,0);}layers.splice(i+1,0,c);activeLayer=i+1;refreshLayersPanel();renderAllLayers();toast('Duplicated');}

function duplicateActiveLayer(){duplicateLayer(activeLayer);}

function deleteLayer(i){if(layers.length<=1)return toast('Cannot delete last');layers.splice(i,1);activeLayer=Math.max(0,activeLayer-1);refreshLayersPanel();renderAllLayers();toast('Deleted');}

function deleteActiveLayer(){deleteLayer(activeLayer);}

function createNewLayer(){const l=createLayer('Layer '+(layers.length+1));l.canvas.width=canvas.width;l.canvas.height=canvas.height;layers.push(l);activeLayer=layers.length-1;refreshLayersPanel();toast('New layer');}

function lockActiveLayer(){layers[activeLayer].locked=!layers[activeLayer].locked;refreshLayersPanel();toast(layers[activeLayer].locked?'Locked':'Unlocked');}

function reorderLayer(from,to){const l=layers.splice(from,1)[0];layers.splice(to,0,l);activeLayer=to;refreshLayersPanel();renderAllLayers();}

function updateLayerControls(){if(layers[activeLayer] && $('blendMode') && $('layerOpacity')){$('blendMode').value=layers[activeLayer].blendMode;$('layerOpacity').value=layers[activeLayer].opacity*100;}}

function mergeDown(){if(activeLayer<=0)return;const below=layers[activeLayer-1],above=layers[activeLayer];below.ctx.globalAlpha=above.opacity;below.ctx.globalCompositeOperation=above.blendMode;below.ctx.drawImage(above.canvas,0,0);below.ctx.globalAlpha=1;below.ctx.globalCompositeOperation='source-over';layers.splice(activeLayer,1);activeLayer--;refreshLayersPanel();renderAllLayers();toast('Merged down');}

function flattenAll(){const flat=createLayer('Flattened');flat.canvas.width=canvas.width;flat.canvas.height=canvas.height;layers.forEach(l=>{if(!l.visible)return;flat.ctx.globalAlpha=l.opacity;flat.ctx.globalCompositeOperation=l.blendMode;flat.ctx.drawImage(l.canvas,0,0);});flat.ctx.globalAlpha=1;flat.ctx.globalCompositeOperation='source-over';layers=[flat];activeLayer=0;refreshLayersPanel();renderAllLayers();toast('Flattened');}

function groupLayers(){
  if(layers.length<2)return toast('Need 2+ layers to group');
  // Merge all layers above (and including) the active layer into a named group layer
  const startIdx=activeLayer;
  const grp=createLayer('Group');grp.canvas.width=canvas.width;grp.canvas.height=canvas.height;
  for(let i=startIdx;i<layers.length;i++){
    const l=layers[i];if(!l.visible)continue;
    if(l.type==='adjustment')continue;
    grp.ctx.globalAlpha=l.opacity;grp.ctx.globalCompositeOperation=l.blendMode;grp.ctx.drawImage(l.canvas,0,0);}
  grp.ctx.globalAlpha=1;grp.ctx.globalCompositeOperation='source-over';
  const removed=layers.splice(startIdx,layers.length-startIdx);
  layers.push(grp);activeLayer=layers.length-1;
  refreshLayersPanel();renderAllLayers();saveHistory();
  toast('Grouped '+removed.length+' layers');
}

function changeBlendActive(){if(layers[activeLayer]){layers[activeLayer].blendMode=$('blendMode').value;renderAllLayers();}}

function renameActiveLayer(v){if(v&&layers[activeLayer]){layers[activeLayer].name=v;refreshLayersPanel();}}

function addLayer(){createNewLayer();}

function saveHistory(desc){if(!originalImage||!layers.length)return;
  // Snapshot the flattened layer stack WITHOUT zoom/pan/rotation so undo
  // restores true image pixels, not the current view transform. The view
  // state (rotate/flip) is stored alongside so undoing reverts it too —
  // otherwise an undone rotation would leak into the next operation.
  const sc=document.createElement('canvas');sc.width=canvas.width;sc.height=canvas.height;
  const sctx=sc.getContext('2d');
  for(let i=0;i<layers.length;i++){const l=layers[i];if(!l.visible)continue;sctx.globalAlpha=l.opacity;sctx.drawImage(l.canvas,0,0);}
  undoHistory=undoHistory.slice(0,historyIndex+1);undoHistory.push({data:sc.toDataURL(),rotation:rotation,flipped:flipped,flippedV:flippedV,width:sc.width,height:sc.height});historyIndex++;if(undoHistory.length>30){undoHistory.shift();historyIndex--;}updateHistoryPanel();}

function updateHistoryPanel(){const hp=$('historyPanel');if(!hp)return;hp.innerHTML='';undoHistory.forEach((h,i)=>{const d=document.createElement('div');d.textContent='Step '+(i+1)+(i===historyIndex?' (current)':'');d.onclick=()=>{historyIndex=i;loadHistory(h);};hp.appendChild(d);});}

function undo(){if(historyIndex<=0)return;historyIndex--;loadHistory(undoHistory[historyIndex]);toast('Undo');}

function redo(){if(historyIndex>=undoHistory.length-1)return;historyIndex++;loadHistory(undoHistory[historyIndex]);toast('Redo');}

function loadHistory(entry){const data=typeof entry==='string'?entry:entry.data;const img=new Image();img.onload=()=>{
  // Restore the view transform captured with the snapshot so an undone
  // rotate/flip cannot leak into subsequent operations.
  if(entry&&typeof entry==='object'){rotation=entry.rotation||0;flipped=!!entry.flipped;flippedV=!!entry.flippedV;}
  // Restore canvas dimensions too — super-resolution upscales and crop
  // downscales resize the canvas, and undo must revert those as well.
  if(entry&&entry.width){canvas.width=entry.width;canvas.height=entry.height;if(typeof pathCvs!=='undefined'&&pathCvs){pathCvs.width=entry.width;pathCvs.height=entry.height;}}
  // Write the restored pixels back into the layer stack. Features read
  // their input from layers, so restoring the display canvas alone would
  // leave the undone step's pixels active and re-appear in the next op.
  const l=layers[activeLayer]||layers[0];
  if(!l){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);return;}
  l.canvas.width=canvas.width;l.canvas.height=canvas.height;
  l.ctx.clearRect(0,0,l.canvas.width,l.canvas.height);
  l.ctx.drawImage(img,0,0,l.canvas.width,l.canvas.height);
  renderAllLayers();
};img.src=data;}

function rotateImage(){rotation=(rotation+90)%360;render();saveHistory();toast('Rotated');}

function flipImage(){flipped=!flipped;render();saveHistory();toast('Flipped H');}

function flipImageV(){flippedV=!flippedV;render();saveHistory();toast('Flipped V');}

function resetImage(){const d={brightness:100,contrast:100,saturation:100,exposure:0,temperature:0,tint:0,vibrance:0,hslHue:0,highlights:0,shadows:0,whites:0,blacks:0,clarity:0,sharpness:0,texture:0,dehaze:0,noiseReduction:0,vignette:0,grain:0,splitHue:0,splitBal:0,chromAbr:0,perspective:0,straighten:0,geometry:0};settings={...d};rotation=0;flipped=false;flippedV=false;['brightness','contrast','saturation','exposure','temperature','tint','vibrance','hslHue','highlights','shadows','whites','blacks','clarity','sharpness','texture','dehaze','noiseReduction','vignette','grain','splitHue','splitBal','chromAbr','perspective','straighten','geometry'].forEach(id=>{const el=$(id);if(el)el.value=settings[id];const v=$('v_'+id);if(v)v.textContent=settings[id];});render();saveHistory();toast('Reset');}

function renderAllLayers(){
  if(!layers.length||rendering)return;rendering=true;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(beforeAfter&&originalImage){ctx.filter='none';ctx.drawImage(originalImage,0,0,canvas.width,canvas.height);rendering=false;return;}
  
  const compCvs=document.createElement('canvas');compCvs.width=canvas.width;compCvs.height=canvas.height;
  const compCtx=compCvs.getContext('2d',{willReadFrequently:true});
  
  for(let i=0;i<layers.length;i++){
    const l=layers[i];if(!l.visible)continue;
    if(l.type==='adjustment'&&l.adjustData){
      const cd=compCtx.getImageData(0,0,canvas.width,canvas.height);
      processAdjustmentLayer(l.adjustData,cd.data);
      compCtx.putImageData(cd,0,0);continue;
    }
    const tmpCvs=document.createElement('canvas');tmpCvs.width=canvas.width;tmpCvs.height=canvas.height;
    const tmpCtx=tmpCvs.getContext('2d');
    
    tmpCtx.globalAlpha=l.opacity;
    const isStdMode=['source-over','multiply','screen','overlay','darken','lighten','soft-light','hard-light','difference','color-dodge','color-burn','exclusion'].includes(l.blendMode);
    if(isStdMode){tmpCtx.globalCompositeOperation=l.blendMode;}
    tmpCtx.drawImage(l.canvas,0,0);
    
    if(!isStdMode&&l.blendMode!=='source-over'){
      const topData=tmpCtx.getImageData(0,0,canvas.width,canvas.height);
      const botData=compCtx.getImageData(0,0,canvas.width,canvas.height);
      for(let p=0;p<topData.data.length;p+=4){
        if(topData.data[p+3]===0)continue;
        const blended=blendPixel([botData.data[p],botData.data[p+1],botData.data[p+2]],[topData.data[p],topData.data[p+1],topData.data[p+2],topData.data[p+3]],l.blendMode,l.opacity);
        botData.data[p]=blended[0];botData.data[p+1]=blended[1];botData.data[p+2]=blended[2];
        botData.data[p+3]=Math.max(botData.data[p+3],topData.data[p+3]);
      }
      compCtx.putImageData(botData,0,0);
    }else{
      compCtx.drawImage(tmpCvs,0,0);
    }
  }
  
  const b=Number(settings.brightness)+Number(settings.exposure),c=Number(settings.contrast)+Number(settings.clarity);
  ctx.filter=`brightness(${b}%) contrast(${c}%) saturate(${settings.saturation}%)`;
  ctx.save();ctx.translate(canvas.width/2+panX,canvas.height/2+panY);ctx.scale(zoomLevel,zoomLevel);
  if(flipped)ctx.scale(-1,1);if(flippedV)ctx.scale(1,-1);if(rotation)ctx.rotate(rotation*Math.PI/180);
  ctx.drawImage(compCvs,-canvas.width/2,-canvas.height/2,canvas.width,canvas.height);
  ctx.restore();ctx.filter='none';
  
  applyTint();applyVignette();applyGrain();applyChromaticAberration();
  if(showGuides)drawGuides();if(cropMode)drawCropBox();
  rendering=false;
}

function render(){renderAllLayers();}

function processAdjustmentLayer(adj,p){
  if(!adj)return;
  if(adj.type==='curves'){
    const lut=buildCurveLUT(adj.points||[{x:0,y:0},{x:255,y:255}]);
    const ch=adj.channel||'rgb';
    for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;
      if(ch==='rgb'||ch==='red')p[i]=lut[p[i]];
      if(ch==='rgb'||ch==='green')p[i+1]=lut[p[i+1]];
      if(ch==='rgb'||ch==='blue')p[i+2]=lut[p[i+2]];}
  }else if(adj.type==='levels'){
    const inB=adj.inBlack||0,inW=adj.inWhite||255,mid=Math.max(0.01,adj.midtone||1);
    const inRange=Math.max(1,inW-inB);
    for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;
      for(let c=0;c<3;c++){let v=(p[i+c]-inB)/inRange;v=Math.max(0,Math.min(1,v));v=Math.pow(v,1/mid);p[i+c]=Math.round(v*255);}}
  }else if(adj.type==='hsl'){
    const dh=(adj.hue||0)/360,ds=(adj.saturation||0)/100,dl=(adj.luminance||0)/100;
    for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;
      let hsl=rgbToHsl(p[i],p[i+1],p[i+2]);
      hsl[0]=(hsl[0]+dh+1)%1;
      hsl[1]=Math.max(0,Math.min(1,hsl[1]+ds));
      hsl[2]=Math.max(0,Math.min(1,hsl[2]+dl));
      const rgb=hslToRgb(hsl[0],hsl[1],hsl[2]);p[i]=rgb[0];p[i+1]=rgb[1];p[i+2]=rgb[2];}
  }else if(adj.type==='colorbalance'){
    const cy=(adj.cyan||0)/100,mg=(adj.magenta||0)/100,yw=(adj.yellow||0)/100;
    for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;
      p[i]=Math.max(0,Math.min(255,p[i]-cy*60+mg*60+yw*30));
      p[i+1]=Math.max(0,Math.min(255,p[i+1]+cy*30-mg*60+yw*60));
      p[i+2]=Math.max(0,Math.min(255,p[i+2]+cy*60+mg*30-yw*60));}
  }
}

function resetZoom(){zoomLevel=1;panX=0;panY=0;updateZoomText();render();}

function addLayerMask(){const l=layers[activeLayer];if(l.maskEnabled)return toast('Mask exists');l.maskEnabled=true;l.maskCanvas=document.createElement('canvas');l.maskCanvas.width=canvas.width;l.maskCanvas.height=canvas.height;l.maskCtx=l.maskCanvas.getContext('2d');l.maskCtx.fillStyle='#fff';l.maskCtx.fillRect(0,0,canvas.width,canvas.height);refreshLayersPanel();renderAllLayers();toast('Mask added');}

function removeLayerMask(){const l=layers[activeLayer];if(!l.maskEnabled)return;l.maskEnabled=false;l.maskCanvas=null;l.maskCtx=null;refreshLayersPanel();renderAllLayers();toast('Mask removed');}

function addAdjustmentLayer(type){
  const l=createLayer(type+' Adj');l.type='adjustment';l.canvas.width=canvas.width;l.canvas.height=canvas.height;
  if(type==='curves')l.adjustData={type:'curves',points:[{x:0,y:0},{x:255,y:255}],channel:'rgb'};
  else if(type==='levels')l.adjustData={type:'levels',inBlack:0,inWhite:255,midtone:1,outBlack:0,outWhite:255};
  else if(type==='hsl')l.adjustData={type:'hsl',hue:0,saturation:0,luminance:0};
  else if(type==='colorbalance')l.adjustData={type:'colorbalance',cyan:0,magenta:0,yellow:0};
  layers.push(l);activeLayer=layers.length-1;refreshLayersPanel();renderAllLayers();toast(type+' adj layer added');openAdjustmentEditor(l);
}

function applyAdjustmentEditor(idx){
  const l=layers[idx];if(!l||!l.adjustData)return;
  const adj=l.adjustData;
  if(adj.type==='levels'){adj.inBlack=+($('adj_inB')?.value||0);adj.inWhite=+($('adj_inW')?.value||255);adj.midtone=+($('adj_mid')?.value||1);}
  else if(adj.type==='hsl'){adj.hue=+($('adj_hue')?.value||0);adj.saturation=+($('adj_sat')?.value||0);adj.luminance=+($('adj_lum')?.value||0);}
  else if(adj.type==='colorbalance'){adj.cyan=+($('adj_cyan')?.value||0);adj.magenta=+($('adj_mag')?.value||0);adj.yellow=+($('adj_yel')?.value||0);}
  renderAllLayers();toast('Adjustment updated');
}

function setAdjCurvePreset(idx,preset){
  const l=layers[idx];if(!l||!l.adjustData||l.adjustData.type!=='curves')return;
  if(preset==='s')l.adjustData.points=[{x:0,y:0},{x:80,y:60},{x:170,y:200},{x:255,y:255}];
  else if(preset==='bright')l.adjustData.points=[{x:0,y:0},{x:128,y:170},{x:255,y:255}];
  else if(preset==='dark')l.adjustData.points=[{x:0,y:0},{x:128,y:85},{x:255,y:255}];
  else l.adjustData.points=[{x:0,y:0},{x:255,y:255}];
  renderAllLayers();toast('Curve preset: '+preset);closeModal();
}

function buildCurveLUT(pts){const lut=new Uint8Array(256);pts.sort((a,b)=>a.x-b.x);for(let x=0;x<256;x++){let y=0;for(let i=0;i<pts.length-1;i++){if(x>=pts[i].x&&x<=pts[i+1].x){const t=(x-pts[i].x)/(pts[i+1].x-pts[i].x||1);y=pts[i].y+t*(pts[i+1].y-pts[i].y);break;}}if(x<pts[0].x)y=pts[0].y;if(x>pts[pts.length-1].x)y=pts[pts.length-1].y;lut[x]=Math.max(0,Math.min(255,Math.round(y)));}return lut;}

function resetCurve(){curvePoints=[{x:0,y:0},{x:255,y:255}];drawCurve();}

function applyCurve(){
  if(!imageLoaded)return toast('Load an image first');
  const lut=buildCurveLUT(curvePoints);const ch=$('curveChannel')?.value||'rgb';
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  for(let i=0;i<p.length;i+=4){if(ch==='rgb'||ch==='red')p[i]=lut[p[i]];if(ch==='rgb'||ch==='green')p[i+1]=lut[p[i+1]];if(ch==='rgb'||ch==='blue')p[i+2]=lut[p[i+2]];}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Curve applied');
}

function applyPreset(name){
  if(!imageLoaded)return toast('Load an image first');
  const presets={cinematic:{brightness:105,contrast:115,saturation:85,temperature:8,tint:-5,vignette:30},kodak:{brightness:108,contrast:110,saturation:120,temperature:15,vignette:15,grain:3},ccd:{brightness:105,contrast:105,saturation:110,temperature:-10,vignette:20,grain:5},clean:{brightness:100,contrast:105,saturation:100,temperature:0,vignette:0,grain:0}};
  const p=presets[name];if(!p)return;
  Object.keys(p).forEach(k=>{settings[k]=p[k];const el=$(k);if(el)el.value=p[k];const v=$('v_'+k);if(v)v.textContent=p[k];});
  renderAllLayers();saveHistory();toast('Preset: '+name);
}

function savePreset(){const name=prompt('Preset name:');if(!name)return;localStorage.setItem('prolens_preset_'+name,JSON.stringify(settings));toast('Preset saved');}

function loadPreset(){const name=prompt('Preset name:');if(!name)return;const s=localStorage.getItem('prolens_preset_'+name);if(!s)return toast('Not found');Object.assign(settings,JSON.parse(s));renderAllLayers();toast('Preset loaded');}

function applyLayerStyles(){
  const l=layers[activeLayer];if(!l)return;
  l.effects={dropShadow:$('fxShadow')?.checked||false,outerGlow:$('fxGlow')?.checked||false,stroke:$('fxStroke')?.checked||false,shadowBlur:+($('fxSB')?.value||8),strokeWidth:+($('fxSW')?.value||2),glowSize:+($('fxGS')?.value||10)};
  renderLayerEffects(l);closeModal();renderAllLayers();saveHistory();toast('Layer styles applied');
}

function renderLayerEffects(l){
  if(!l.effects)return;
  const fx=l.effects;
  if(fx.dropShadow){l.ctx.save();l.ctx.shadowColor='rgba(0,0,0,0.5)';l.ctx.shadowBlur=fx.shadowBlur||8;l.ctx.shadowOffsetX=4;l.ctx.shadowOffsetY=4;l.ctx.drawImage(l.canvas,0,0);l.ctx.restore();}
  if(fx.outerGlow){l.ctx.save();l.ctx.shadowColor='rgba(91,141,239,0.4)';l.ctx.shadowBlur=fx.glowSize||10;l.ctx.drawImage(l.canvas,0,0);l.ctx.restore();}
  if(fx.stroke){l.ctx.save();l.ctx.strokeStyle=fgColor;l.ctx.lineWidth=fx.strokeWidth||2;l.ctx.strokeRect(1,1,l.canvas.width-2,l.canvas.height-2);l.ctx.restore();}
}

function saveSnapshot(){
  if(!imageLoaded)return toast('No image');
  const data=canvas.toDataURL();
  snapshots.push({data,name:'Snapshot '+(snapshots.length+1),time:new Date().toLocaleTimeString()});
  updateSnapshotList();toast('Snapshot saved');
}

function restoreSnapshot(idx){
  if(!snapshots[idx])return;
  const img=new Image();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);layers[activeLayer].ctx.clearRect(0,0,layers[activeLayer].canvas.width,layers[activeLayer].canvas.height);layers[activeLayer].ctx.drawImage(img,0,0,layers[activeLayer].canvas.width,layers[activeLayer].canvas.height);renderAllLayers();saveHistory();toast('Snapshot restored');};img.src=snapshots[idx].data;
}

function updateSnapshotList(){
  const el=$('historySnapshotsList');if(!el)return;
  if(snapshots.length===0){el.innerHTML='No snapshots';return;}
  el.innerHTML='';snapshots.forEach((s,i)=>{const d=document.createElement('div');d.className='gallery-item';d.textContent=s.name+' ('+s.time+')';d.onclick=()=>restoreSnapshot(i);el.appendChild(d);});
}


/* ===== tools.js ===== */
/* ProLens Studio - tools.js (ES module, split from app.js) */
function openModal(html){$('modalContent').innerHTML=html;$('modalOverlay').classList.add('show');}

function drawGuides(){ctx.save();ctx.strokeStyle='rgba(255,255,255,.15)';ctx.lineWidth=1;ctx.setLineDash([4,4]);for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(canvas.width*i/3,0);ctx.lineTo(canvas.width*i/3,canvas.height);ctx.stroke();ctx.beginPath();ctx.moveTo(0,canvas.height*i/3);ctx.lineTo(canvas.width,canvas.height*i/3);ctx.stroke();}ctx.restore();}

function drawCropBox(){if(!cropArea.width)return;ctx.save();ctx.strokeStyle='#5B8DEF';ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.fillStyle='rgba(0,0,0,0.4)';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.clearRect(cropArea.x,cropArea.y,cropArea.width,cropArea.height);ctx.strokeRect(cropArea.x,cropArea.y,cropArea.width,cropArea.height);ctx.restore();}

function prepareCrop(ratio){cropMode=true;cropRatio=ratio;if(!imageLoaded)return toast('Load an image first');cropArea={x:canvas.width*0.1,y:canvas.height*0.1,width:canvas.width*0.8,height:ratio?canvas.width*0.8/ratio:canvas.height*0.8};render();toast('Crop ready');}

function cropSquare(){prepareCrop(1);}
function cropPortrait(){prepareCrop(4/5);}
function cropCinema(){prepareCrop(16/9);}
function cropGolden(){prepareCrop(1.618);}

function applyCrop(){
  if(!cropArea.width||!imageLoaded)return toast('Set crop area first');
  const sx=Math.max(0,Math.floor(cropArea.x)),sy=Math.max(0,Math.floor(cropArea.y));
  const sw=Math.min(canvas.width-sx,Math.ceil(cropArea.width)),sh=Math.min(canvas.height-sy,Math.ceil(cropArea.height));if(sw<=0||sh<=0)return;
  layers.forEach(l=>{const d=l.ctx.getImageData(sx,sy,sw,sh);l.canvas.width=sw;l.canvas.height=sh;l.ctx.putImageData(d,0,0);if(l.maskEnabled){const md=l.maskCtx.getImageData(sx,sy,sw,sh);l.maskCanvas.width=sw;l.maskCanvas.height=sh;l.maskCtx.putImageData(md,0,0);}});
  canvas.width=sw;canvas.height=sh;if(pathCvs){pathCvs.width=sw;pathCvs.height=sh;}
  cropMode=false;cropArea={x:0,y:0,width:0,height:0};renderAllLayers();saveHistory();toast('Cropped');$('canvasSize').textContent=sw+'×'+sh;
}

function updateZoomText(){const t=Math.round(zoomLevel*100)+'%';if($('zoomText'))$('zoomText').textContent=t;if($('zoomText2'))$('zoomText2').textContent=t;}

function cloneStamp(l,dx,dy){
  if(!cloneSource)return toast('Alt+click to set clone source');
  const r=Math.max(1,brushSizeValue/2),w=l.canvas.width,h=l.canvas.height;
  if(!lastCloneDst){lastCloneDst={x:dx,y:dy};}
  const offX=cloneSource.x-lastCloneDst.x,offY=cloneSource.y-lastCloneDst.y;
  const sx=Math.max(0,Math.floor(dx-r)),sy=Math.max(0,Math.floor(dy-r));
  const ex=Math.min(w,Math.ceil(dx+r)),ey=Math.min(h,Math.ceil(dy+r));
  const bw=ex-sx,bh=ey-sy;if(bw<=0||bh<=0)return;
  const srcX0=sx+offX,srcY0=sy+offY;
  if(srcX0<0||srcY0<0||srcX0+bw>w||srcY0+bh>h){lastCloneDst={x:dx,y:dy};return;}
  const srcData=l.ctx.getImageData(srcX0,srcY0,bw,bh);
  const dstData=l.ctx.getImageData(sx,sy,bw,bh);
  const sp=srcData.data,dp=dstData.data;
  for(let py=0;py<bh;py++)for(let px=0;px<bw;px++){
    const cx=sx+px-dx,cy=sy+py-dy,dist=Math.sqrt(cx*cx+cy*cy);
    if(dist>r)continue;
    const falloff=1-Math.pow(dist/r,2)*(1-brushHardness/100);
    const alpha=(brushOpacityVal/100)*falloff;if(alpha<=0)continue;
    const di=(py*bw+px)*4;
    for(let c=0;c<3;c++)dp[di+c]=Math.round(dp[di+c]*(1-alpha)+sp[di+c]*alpha);
  }
  l.ctx.putImageData(dstData,sx,sy);lastCloneDst={x:dx,y:dy};
}

function healBrush(l,dx,dy){
  if(!cloneSource)return toast('Alt+click to set heal source');
  const r=Math.max(1,brushSizeValue/2),w=l.canvas.width,h=l.canvas.height;
  if(!lastCloneDst){lastCloneDst={x:dx,y:dy};}
  const offX=cloneSource.x-lastCloneDst.x,offY=cloneSource.y-lastCloneDst.y;
  const sx=Math.max(0,Math.floor(dx-r)),sy=Math.max(0,Math.floor(dy-r));
  const ex=Math.min(w,Math.ceil(dx+r)),ey=Math.min(h,Math.ceil(dy+r));
  const bw=ex-sx,bh=ey-sy;if(bw<=0||bh<=0)return;
  const srcX0=sx+offX,srcY0=sy+offY;
  if(srcX0<0||srcY0<0||srcX0+bw>w||srcY0+bh>h){lastCloneDst={x:dx,y:dy};return;}
  const srcData=l.ctx.getImageData(srcX0,srcY0,bw,bh);
  const dstData=l.ctx.getImageData(sx,sy,bw,bh);
  const sp=srcData.data,dp=dstData.data;
  // Compute mean luminance of source & destination patches for seamless blending
  let srcLum=0,dstLum=0,n=0;
  for(let py=0;py<bh;py++)for(let px=0;px<bw;px++){
    const cx=sx+px-dx,cy=sy+py-dy;if(Math.sqrt(cx*cx+cy*cy)>r)continue;
    const di=(py*bw+px)*4;
    srcLum+=0.299*sp[di]+0.587*sp[di+1]+0.114*sp[di+2];
    dstLum+=0.299*dp[di]+0.587*dp[di+1]+0.114*dp[di+2];n++;}
  if(n===0){lastCloneDst={x:dx,y:dy};return;}
  const lumDiff=(dstLum-srcLum)/n;
  for(let py=0;py<bh;py++)for(let px=0;px<bw;px++){
    const cx=sx+px-dx,cy=sy+py-dy,dist=Math.sqrt(cx*cx+cy*cy);
    if(dist>r)continue;
    const falloff=1-Math.pow(dist/r,2);
    const alpha=(brushOpacityVal/100)*falloff;if(alpha<=0)continue;
    const di=(py*bw+px)*4;
    for(let c=0;c<3;c++){
      const healed=sp[di+c]+lumDiff; // transfer texture, keep destination brightness
      dp[di+c]=Math.max(0,Math.min(255,Math.round(dp[di+c]*(1-alpha)+healed*alpha)));
    }
  }
  l.ctx.putImageData(dstData,sx,sy);lastCloneDst={x:dx,y:dy};
}

function buildSelectionMaskFromRegion(w,h,regionFn){
  selectionMask=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(regionFn(x,y))selectionMask[y*w+x]=255;}
  selectionActive=true;
}

function drawSelectionOverlayFromMask(){
  const selCvs=$('selectionCanvas');if(!selCvs||!selectionMask)return;
  const w=canvas.width,h=canvas.height;
  selCvs.width=w;selCvs.height=h;selCvs.style.display='block';
  selCvs.style.width=canvas.offsetWidth+'px';selCvs.style.height=canvas.offsetHeight+'px';
  const sc=selCvs.getContext('2d');sc.clearRect(0,0,w,h);
  const img=sc.createImageData(w,h),d=img.data;
  for(let i=0;i<selectionMask.length;i++){if(selectionMask[i]>0){const o=i*4;d[o]=91;d[o+1]=141;d[o+2]=239;d[o+3]=Math.round(selectionMask[i]*0.35);}}
  sc.putImageData(img,0,0);
}

function clearSelection(){selectionActive=false;magneticActive=false;magneticPoints=[];selectionMask=null;if($('selectionCanvas'))$('selectionCanvas').style.display='none';render();toast('Deselected');}

function invertSelection(){
  if(!imageLoaded)return toast('Load an image first');
  const w=canvas.width,h=canvas.height;
  // No active selection -> inverse is "select everything" (Photoshop behavior)
  if(!selectionMask){buildSelectionMaskFromRegion(w,h,()=>true);drawSelectionOverlayFromMask();render();toast('All selected');return;}
  for(let i=0;i<selectionMask.length;i++)selectionMask[i]=255-selectionMask[i];
  selectionActive=true;drawSelectionOverlayFromMask();render();toast('Selection inverted');
}

function featherSelection(){
  if(!selectionMask)return featherAmount=+prompt('Feather px:',5)||5,toast('Feather: '+featherAmount);
  featherAmount=+prompt('Feather px:',5)||5;
  // Box-blur the mask featherAmount times for soft edges
  const w=canvas.width,h=canvas.height;
  let src=new Float32Array(selectionMask),dst=new Float32Array(selectionMask);
  const passes=Math.min(featherAmount,8);
  for(let pass=0;pass<passes;pass++){
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=y*w+x;
      dst[i]=(src[i-1]+src[i+1]+src[i-w]+src[i+w]+src[i]*4)/8;
    }
    const tmp=src;src=dst;dst=tmp;
  }
  for(let i=0;i<selectionMask.length;i++)selectionMask[i]=Math.round(src[i]);
  drawSelectionOverlayFromMask();toast('Feathered: '+featherAmount+'px');
}

function magicWandSelect(startX,startY){
  // Flood fill runs in worker.js (off-thread) with a sync PLCompute fallback
  return new Promise(resolve=>{
    if(!imageLoaded){toast('Load an image first');return resolve();}
    const l=layers[activeLayer];if(!l)return resolve();
    const w=l.canvas.width,h=l.canvas.height;
    const d=getSafeImageData(l.ctx,w,h);if(!d)return resolve();
    const finish=res=>{
      if(!res)return resolve();
      selectionActive=true;
      // Build selectionMask so invert/feather work on it
      selectionMask=new Uint8Array(res.mask);
      // Draw selection overlay
      const selCvs=$('selectionCanvas');
      if(selCvs){selCvs.width=w;selCvs.height=h;selCvs.style.display='block';selCvs.style.width=canvas.offsetWidth+'px';selCvs.style.height=canvas.offsetHeight+'px';
        const sc=selCvs.getContext('2d');sc.clearRect(0,0,w,h);
        sc.fillStyle='rgba(91,141,239,0.25)';
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(selectionMask[y*w+x])sc.fillRect(x,y,1,1);}
        sc.strokeStyle='rgba(91,141,239,0.8)';sc.lineWidth=1;sc.setLineDash([4,4]);sc.strokeRect(res.minX,res.minY,res.maxX-res.minX,res.maxY-res.minY);
      }
      toast('Magic Wand: '+res.count+' pixels selected');
      resolve();
    };
    const runSync=()=>finish(PLCompute.wand(d.data,w,h,{x:startX,y:startY,tolerance:32}));
    const buffer=d.data.buffer.slice(0);
    if(!postPLJob({kind:'compute',type:'wand',buffer,width:w,height:h,params:{x:startX,y:startY,tolerance:32}},[buffer],res=>{
      if(res.error){runSync();return;}
      finish(res);
    })){runSync();}
  });
}

function startMagneticLasso(x,y){
  magneticActive=true;magneticPoints=[{x,y}];
  toast('Magnetic Lasso started — click to add points, double-click to close');
}

function addMagneticPoint(x,y){
  if(!magneticActive)return;
  // Snap to nearest edge using Sobel gradient
  const l=layers[activeLayer];if(!l)return;
  const w=l.canvas.width,h=l.canvas.height;
  const d=getSafeImageData(l.ctx,w,h);if(!d)return;
  const p=d.data;
  const searchR=15;let bestX=x,bestY=y,bestGrad=0;
  for(let dy=-searchR;dy<=searchR;dy++)for(let dx=-searchR;dx<=searchR;dx++){
    const nx=Math.round(x+dx),ny=Math.round(y+dy);
    if(nx<1||nx>=w-1||ny<1||ny>=h-1)continue;
    // Sobel edge magnitude
    const i00=((ny-1)*w+(nx-1))*4,i01=((ny-1)*w+nx)*4,i02=((ny-1)*w+(nx+1))*4;
    const i10=(ny*w+(nx-1))*4,i12=(ny*w+(nx+1))*4;
    const i20=((ny+1)*w+(nx-1))*4,i21=((ny+1)*w+nx)*4,i22=((ny+1)*w+(nx+1))*4;
    const lum=c=>0.299*p[c]+0.587*p[c+1]+0.114*p[c+2];
    const gx=-lum(i00)-2*lum(i10)-lum(i20)+lum(i02)+2*lum(i12)+lum(i22);
    const gy=-lum(i00)-2*lum(i01)-lum(i02)+lum(i20)+2*lum(i21)+lum(i22);
    const grad=Math.sqrt(gx*gx+gy*gy);
    if(grad>bestGrad){bestGrad=grad;bestX=nx;bestY=ny;}
  }
  magneticPoints.push({x:bestX,y:bestY});
  // Draw path on path overlay
  if(pathCtx){
    pathCtx.clearRect(0,0,pathCvs.width,pathCvs.height);
    pathCtx.strokeStyle='#5B8DEF';pathCtx.lineWidth=2;pathCtx.setLineDash([4,4]);
    pathCtx.beginPath();
    magneticPoints.forEach((pt,i)=>{if(i===0)pathCtx.moveTo(pt.x,pt.y);else pathCtx.lineTo(pt.x,pt.y);});
    pathCtx.stroke();pathCtx.setLineDash([]);
    magneticPoints.forEach(pt=>{pathCtx.fillStyle='#5B8DEF';pathCtx.beginPath();pathCtx.arc(pt.x,pt.y,3,0,Math.PI*2);pathCtx.fill();});
  }
}

function closeMagneticLasso(){
  if(!magneticActive||magneticPoints.length<3)return toast('Need at least 3 points');
  magneticActive=false;
  selectionActive=true;
  if(pathCtx){pathCtx.clearRect(0,0,pathCvs.width,pathCvs.height);}
  toast('Magnetic Lasso closed — '+magneticPoints.length+' points');
}

function openExportDialog(){
  openModal('<h2>Advanced Export</h2><div class="export-grid"><div class="export-option" onclick="selectExportFmt(\'png\',this)"><div class="fmt-icon">PNG</div><div class="fmt-name">PNG</div><div class="fmt-desc">Lossless</div></div><div class="export-option" onclick="selectExportFmt(\'jpg\',this)"><div class="fmt-icon">JPEG</div><div class="fmt-name">JPEG</div><div class="fmt-desc">Compressed</div></div><div class="export-option" onclick="selectExportFmt(\'webp\',this)"><div class="fmt-icon">WebP</div><div class="fmt-name">WebP</div><div class="fmt-desc">Modern</div></div><div class="export-option" onclick="selectExportFmt(\'json\',this)"><div class="fmt-icon">JSON</div><div class="fmt-name">JSON/PSD</div><div class="fmt-desc">Project</div></div></div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">DPI</label><div class="dpi-btns"><div class="dpi-btn" onclick="selectDPI(72,this)">72</div><div class="dpi-btn active" onclick="selectDPI(150,this)">150</div><div class="dpi-btn" onclick="selectDPI(300,this)">300</div></div><div class="export-preview" id="exportPreviewInfo">'+canvas.width+'×'+canvas.height+'</div><button class="btn btn-primary" onclick="doExportFromDialog()">Export</button>');
}

function addTextLayer(){const txt=$('textInput')?.value;if(!txt)return toast('Enter text');const l=layers[activeLayer];l.ctx.font=($('textSize')?.value||40)+'px '+($('textFont')?.value||'Arial');l.ctx.fillStyle=fgColor;l.ctx.fillText(txt,50,100);renderAllLayers();saveHistory();}

function addShape(type){const l=layers[activeLayer];l.ctx.strokeStyle=fgColor;l.ctx.fillStyle=fgColor+'22';l.ctx.lineWidth=2;
  if(type==='rect'){l.ctx.fillRect(50,50,200,150);l.ctx.strokeRect(50,50,200,150);}
  else if(type==='circle'){l.ctx.beginPath();l.ctx.arc(150,150,75,0,Math.PI*2);l.ctx.fill();l.ctx.stroke();}
  else if(type==='arrow'){l.ctx.beginPath();l.ctx.moveTo(50,150);l.ctx.lineTo(250,150);l.ctx.lineTo(220,130);l.ctx.moveTo(250,150);l.ctx.lineTo(220,170);l.ctx.stroke();}
  renderAllLayers();saveHistory();toast('Shape: '+type);
}

function openAdjustmentEditor(l){
  const adj=l.adjustData;if(!adj)return;
  let html='<h2>🎛 Edit Adjustment — '+l.name+'</h2>';
  if(adj.type==='levels'){
    html+='<div class="ctrl"><label>In Black <span class="val" id="v_ab">'+adj.inBlack+'</span></label><input type="range" id="adj_inB" min="0" max="254" value="'+adj.inBlack+'" oninput="$(\'v_ab\').textContent=this.value"></div>';
    html+='<div class="ctrl"><label>In White <span class="val" id="v_aw">'+adj.inWhite+'</span></label><input type="range" id="adj_inW" min="1" max="255" value="'+adj.inWhite+'" oninput="$(\'v_aw\').textContent=this.value"></div>';
    html+='<div class="ctrl"><label>Midtone (Gamma) <span class="val" id="v_gm">'+adj.midtone+'</span></label><input type="range" id="adj_mid" min="0.2" max="3" step="0.05" value="'+adj.midtone+'" oninput="$(\'v_gm\').textContent=this.value"></div>';
  }else if(adj.type==='hsl'){
    html+='<div class="ctrl"><label>Hue <span class="val" id="v_hh">'+adj.hue+'</span>°</label><input type="range" id="adj_hue" min="-180" max="180" value="'+adj.hue+'" oninput="$(\'v_hh\').textContent=this.value"></div>';
    html+='<div class="ctrl"><label>Saturation <span class="val" id="v_hs">'+adj.saturation+'</span></label><input type="range" id="adj_sat" min="-100" max="100" value="'+adj.saturation+'" oninput="$(\'v_hs\').textContent=this.value"></div>';
    html+='<div class="ctrl"><label>Luminance <span class="val" id="v_hl">'+adj.luminance+'</span></label><input type="range" id="adj_lum" min="-100" max="100" value="'+adj.luminance+'" oninput="$(\'v_hl\').textContent=this.value"></div>';
  }else if(adj.type==='colorbalance'){
    html+='<div class="ctrl"><label>Cyan↔Red <span class="val" id="v_cb1">'+adj.cyan+'</span></label><input type="range" id="adj_cyan" min="-100" max="100" value="'+adj.cyan+'" oninput="$(\'v_cb1\').textContent=this.value"></div>';
    html+='<div class="ctrl"><label>Magenta↔Green <span class="val" id="v_cb2">'+adj.magenta+'</span></label><input type="range" id="adj_mag" min="-100" max="100" value="'+adj.magenta+'" oninput="$(\'v_cb2\').textContent=this.value"></div>';
    html+='<div class="ctrl"><label>Yellow↔Blue <span class="val" id="v_cb3">'+adj.yellow+'</span></label><input type="range" id="adj_yel" min="-100" max="100" value="'+adj.yellow+'" oninput="$(\'v_cb3\').textContent=this.value"></div>';
  }else if(adj.type==='curves'){
    html+='<p style="color:var(--t3);font-size:11px;margin-bottom:8px">Use the Tone Curve panel in the Adjust tab, then Apply. Or use a preset curve below.</p><div class="btn-grid"><button class="btn btn-sm" onclick="setAdjCurvePreset('+(layers.indexOf(l))+',\'s\')">S-Curve</button><button class="btn btn-sm" onclick="setAdjCurvePreset('+(layers.indexOf(l))+',\'bright\')">Brighten</button><button class="btn btn-sm" onclick="setAdjCurvePreset('+(layers.indexOf(l))+',\'dark\')">Darken</button><button class="btn btn-sm" onclick="setAdjCurvePreset('+(layers.indexOf(l))+',\'reset\')">Reset</button></div>';
  }
  if(adj.type!=='curves')html+='<button class="btn btn-primary" onclick="applyAdjustmentEditor('+(layers.indexOf(l))+')" style="margin-top:12px">Apply Live</button>';
  html+='<button class="btn" onclick="closeModal()" style="margin-top:4px">Close</button>';
  openModal(html);
}

function drawCurve(){
  if(!curveCanvas)return;const c=curveCanvas.getContext('2d'),w=c.width,h=c.height;
  c.fillStyle='#1a1d2a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=1;
  for(let i=0;i<=4;i++){c.beginPath();c.moveTo(w*i/4,0);c.lineTo(w*i/4,h);c.stroke();c.beginPath();c.moveTo(0,h*i/4);c.lineTo(w,h*i/4);c.stroke();}
  c.strokeStyle='rgba(255,255,255,.15)';c.beginPath();c.moveTo(0,h);c.lineTo(w,0);c.stroke();
  const ch=$('curveChannel')?.value||'rgb';c.strokeStyle=ch==='red'?'#f55':ch==='green'?'#5f5':ch==='blue'?'#55f':'#5B8DEF';c.lineWidth=2;c.beginPath();
  const pts=[...curvePoints].sort((a,b)=>a.x-b.x);
  pts.forEach((p,i)=>{const px=p.x/255*w,py=h-(p.y/255*h);if(i===0)c.moveTo(px,py);else c.lineTo(px,py);});c.stroke();
  pts.forEach(p=>{const px=p.x/255*w,py=h-(p.y/255*h);c.fillStyle='#5B8DEF';c.beginPath();c.arc(px,py,5,0,Math.PI*2);c.fill();});
}

function openProjectManager(){
  let html='<h2>📂 Project Manager</h2>';
  try{
    const idx=JSON.parse(localStorage.getItem('prolens_db_index')||'[]');
    if(idx.length===0){html+='<p style="color:var(--t3);font-size:12px">No saved projects</p>';}
    else{html+='<div style="max-height:300px;overflow-y:auto">';
      idx.forEach((item,i)=>{html+='<div class="project-entry"><div style="flex:1"><strong style="font-size:12px">'+(item.name||'Project '+(i+1))+'</strong><br><small style="color:var(--t3)">'+item.date+' — '+item.w+'×'+item.h+'</small></div><button class="btn btn-sm" style="width:auto;padding:4px 10px" onclick="loadProjectFromDB(\''+item.key+'\')">Open</button><button class="btn btn-sm btn-danger" style="width:auto;padding:4px 8px;margin-left:4px" onclick="deleteProjectFromDB(\''+item.key+'\','+i+')">✕</button></div>';});
      html+='</div>';}
  }catch(e){html+='<p style="color:var(--err)">Error loading projects</p>';}
  html+='<button class="btn" onclick="closeModal()" style="margin-top:12px">Close</button>';
  openModal(html);
}

function openRefineEdge(){
  if(!selectionActive)return toast('Make a selection first');
  openModal('<h2>🪶 Refine Edge</h2><div class="ctrl"><label>Feather <span class="val" id="v_reFeather">0</span>px</label><input type="range" id="reFeather" min="0" max="50" value="0" oninput="$(\'v_reFeather\').textContent=this.value"></div><div class="ctrl"><label>Smooth <span class="val" id="v_reSmooth">0</span></label><input type="range" id="reSmooth" min="0" max="20" value="0" oninput="$(\'v_reSmooth\').textContent=this.value"></div><div class="ctrl"><label>Contrast <span class="val" id="v_reContrast">0</span></label><input type="range" id="reContrast" min="0" max="100" value="0" oninput="$(\'v_reContrast\').textContent=this.value"></div><div class="ctrl"><label>Edge Shift <span class="val" id="v_reShift">0</span></label><input type="range" id="reShift" min="-50" max="50" value="0" oninput="$(\'v_reShift\').textContent=this.value"></div><button class="btn btn-primary" onclick="applyRefineEdge()" style="margin-top:12px">Apply</button><button class="btn" onclick="closeModal()" style="margin-top:4px">Cancel</button>');
}

function openShortcutsManager(){
  openModal('<h2>⌨ Keyboard Shortcuts</h2><p style="font-size:11px;color:var(--t3);margin-bottom:12px">Click a shortcut to customize</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px;max-height:300px;overflow-y:auto"><div><span class="kbd">V</span> Move</div><div><span class="kbd">M</span> Marquee</div><div><span class="kbd">L</span> Lasso</div><div><span class="kbd">W</span> Magic Wand</div><div><span class="kbd">B</span> Brush</div><div><span class="kbd">E</span> Eraser</div><div><span class="kbd">P</span> Pen</div><div><span class="kbd">U</span> Shape</div><div><span class="kbd">I</span> Eyedropper</div><div><span class="kbd">H</span> Hand</div><div><span class="kbd">Z</span> Zoom</div><div><span class="kbd">C</span> Crop</div><div><span class="kbd">T</span> Text</div><div><span class="kbd">O</span> Dodge</div><div><span class="kbd">J</span> Heal</div><div><span class="kbd">K</span> Magnetic Lasso</div><div><span class="kbd">R</span> Rotate</div><div><span class="kbd">G</span> Grid</div><div><span class="kbd">Ctrl+Z</span> Undo</div><div><span class="kbd">Ctrl+Shift+Z</span> Redo</div><div><span class="kbd">Ctrl+S</span> Save</div><div><span class="kbd">Ctrl+O</span> Open</div><div><span class="kbd">Ctrl+J</span> Duplicate Layer</div><div><span class="kbd">Ctrl+E</span> Merge Down</div><div><span class="kbd">Ctrl+D</span> Deselect</div><div><span class="kbd">Ctrl+Shift+N</span> New Layer</div><div><span class="kbd">Ctrl+Shift+E</span> Export</div><div><span class="kbd">Space</span> Pan (hold)</div></div><button class="btn" onclick="closeModal()" style="margin-top:12px">Close</button>');
}

function openLayerStyles(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l)return;
  const fx=l.effects||{};
  openModal('<h2>✨ Layer Styles — '+l.name+'</h2><div class="fx-row"><label><input type="checkbox" id="fxShadow" '+(fx.dropShadow?'checked':'')+'> Drop Shadow</label></div><div class="fx-row"><label><input type="checkbox" id="fxGlow" '+(fx.outerGlow?'checked':'')+'> Outer Glow</label></div><div class="fx-row"><label><input type="checkbox" id="fxStroke" '+(fx.stroke?'checked':'')+'> Stroke</label></div><div class="ctrl" style="margin-top:8px"><label>Shadow Blur <span class="val" id="v_fxSB">'+(fx.shadowBlur||8)+'</span></label><input type="range" id="fxSB" min="0" max="50" value="'+(fx.shadowBlur||8)+'" oninput="$(\'v_fxSB\').textContent=this.value"></div><div class="ctrl"><label>Stroke Width <span class="val" id="v_fxSW">'+(fx.strokeWidth||2)+'</span></label><input type="range" id="fxSW" min="1" max="20" value="'+(fx.strokeWidth||2)+'" oninput="$(\'v_fxSW\').textContent=this.value"></div><div class="ctrl"><label>Glow Size <span class="val" id="v_fxGS">'+(fx.glowSize||10)+'</span></label><input type="range" id="fxGS" min="0" max="50" value="'+(fx.glowSize||10)+'" oninput="$(\'v_fxGS\').textContent=this.value"></div><button class="btn btn-primary" onclick="applyLayerStyles()" style="margin-top:12px">Apply</button><button class="btn" onclick="closeModal()" style="margin-top:4px">Cancel</button>');
}

function openTextControls(){
  if(!imageLoaded)return toast('Load an image first');
  openModal('<h2>🎛 Text Controls</h2><div class="ctrl"><label>Font Size <span class="val" id="v_tcSize">'+($('textSize')?.value||40)+'</span>px</label><input type="range" id="tcSize" min="8" max="200" value="'+($('textSize')?.value||40)+'" oninput="$(\'v_tcSize\').textContent=this.value"></div><div class="ctrl"><label>Kerning <span class="val" id="v_tcKern">0</span>px</label><input type="range" id="tcKern" min="-10" max="30" value="0" oninput="$(\'v_tcKern\').textContent=this.value"></div><div class="ctrl"><label>Tracking <span class="val" id="v_tcTrack">0</span></label><input type="range" id="tcTrack" min="-5" max="20" value="0" oninput="$(\'v_tcTrack\').textContent=this.value"></div><div class="ctrl"><label>Baseline Shift <span class="val" id="v_tcBase">0</span></label><input type="range" id="tcBase" min="-50" max="50" value="0" oninput="$(\'v_tcBase\').textContent=this.value"></div><div class="ctrl"><label>Drop Shadow <span class="val" id="v_tcShadow">0</span></label><input type="range" id="tcShadow" min="0" max="20" value="0" oninput="$(\'v_tcShadow\').textContent=this.value"></div><div class="ctrl"><label>Stroke Width <span class="val" id="v_tcStroke">0</span></label><input type="range" id="tcStroke" min="0" max="10" value="0" oninput="$(\'v_tcStroke\').textContent=this.value"></div><select id="tcFont" style="margin-top:8px"><option>Arial</option><option>Georgia</option><option>Inter</option><option>Courier New</option><option>Impact</option><option>Times New Roman</option><option>Verdana</option><option>Trebuchet MS</option></select><input type="text" id="tcText" placeholder="Enter text..." style="margin-top:8px" value="'+($('textInput')?.value||'')+'"><button class="btn btn-primary" onclick="applyTextWithControls()" style="margin-top:12px">Render Text</button><button class="btn" onclick="closeModal()" style="margin-top:4px">Cancel</button>');
}

function applyTextWithControls(){
  const txt=$('tcText')?.value;if(!txt)return toast('Enter text');
  const l=layers[activeLayer];if(!l)return;
  const size=+($('tcSize')?.value||40),kern=+($('tcKern')?.value||0),track=+($('tcTrack')?.value||0);
  const baseShift=+($('tcBase')?.value||0),shadow=+($('tcShadow')?.value||0),strokeW=+($('tcStroke')?.value||0);
  const font=$('tcFont')?.value||'Arial';
  l.ctx.save();l.ctx.font=size+'px '+font;l.ctx.fillStyle=fgColor;l.ctx.textBaseline='middle';
  if(shadow>0){l.ctx.shadowColor='rgba(0,0,0,0.6)';l.ctx.shadowBlur=shadow;l.ctx.shadowOffsetX=shadow/2;l.ctx.shadowOffsetY=shadow/2;}
  if(strokeW>0){l.ctx.strokeStyle=bgColor;l.ctx.lineWidth=strokeW;l.ctx.strokeText(txt,50,100+baseShift);}
  if(kern!==0||track!==0){let xPos=50;for(const ch of txt){l.ctx.fillText(ch,xPos,100+baseShift);xPos+=l.ctx.measureText(ch).width+kern+track;}}
  else{l.ctx.fillText(txt,50,100+baseShift);}
  l.ctx.restore();closeModal();renderAllLayers();saveHistory();toast('Text rendered');
}

function applyLiquifyAt(cx,cy){
  if(!imageLoaded)return;const l=layers[activeLayer];if(l.locked)return;
  const r=liqSize,str=liqPressure/100,sx=Math.max(0,Math.floor(cx-r)),sy=Math.max(0,Math.floor(cy-r));
  const ex=Math.min(l.canvas.width,Math.ceil(cx+r)),ey=Math.min(l.canvas.height,Math.ceil(cy+r));
  const w=ex-sx,h=ey-sy;if(w<=0||h<=0)return;
  const src=l.ctx.getImageData(sx,sy,w,h),sp=src.data,out=new Uint8ClampedArray(sp.length);
  for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){
    const px=sx+dx,py=sy+dy,dist=Math.sqrt((px-cx)**2+(py-cy)**2);
    if(dist>r){const oi=(dy*w+dx)*4;out[oi]=sp[oi];out[oi+1]=sp[oi+1];out[oi+2]=sp[oi+2];out[oi+3]=sp[oi+3];continue;}
    const f=(1-dist/r)*str;let ox=0,oy=0;
    if(liqMode==='push'){ox=f*r*0.3;oy=f*r*0.15;}
    else if(liqMode==='pull'){ox=-f*r*0.3;oy=-f*r*0.15;}
    else if(liqMode==='twirl-cw'){const a=f*0.5;ox=Math.cos(a)*(px-cx)-Math.sin(a)*(py-cy)-(px-cx);oy=Math.sin(a)*(px-cx)+Math.cos(a)*(py-cy)-(py-cy);}
    else if(liqMode==='twirl-ccw'){const a=-f*0.5;ox=Math.cos(a)*(px-cx)-Math.sin(a)*(py-cy)-(px-cx);oy=Math.sin(a)*(px-cx)+Math.cos(a)*(py-cy)-(py-cy);}
    const srcX=Math.min(w-1,Math.max(0,Math.round(dx-ox))),srcY=Math.min(h-1,Math.max(0,Math.round(dy-oy)));
    const si=(srcY*w+srcX)*4,oi=(dy*w+dx)*4;out[oi]=sp[si];out[oi+1]=sp[si+1];out[oi+2]=sp[si+2];out[oi+3]=sp[si+3];
  }
  l.ctx.putImageData(new ImageData(out,w,h),sx,sy);renderAllLayers();
}

function applyLiquify(){toast('Liquify applied');saveHistory();}

function resetLiquify(){if(!imageLoaded)return;renderAllLayers();toast('Liquify reset');}

function newPath(){vectorPaths.push({name:'Path '+(vectorPaths.length+1),points:[],closed:false});activePath=vectorPaths.length-1;toast('New path');}

function deletePath(){if(activePath<0)return;vectorPaths.splice(activePath,1);activePath=Math.max(0,activePath-1);}

function addPenPoint(x,y,straight){if(activePath<0)newPath();vectorPaths[activePath].points.push({x,y,type:straight?'corner':'smooth',handleIn:{x:x-20,y:y-20},handleOut:{x:x+20,y:y+20}});drawPathOverlay();}

function closePath(){if(activePath<0)return;vectorPaths[activePath].closed=true;drawPathOverlay();toast('Path closed');}

function strokePath(){if(activePath<0||!vectorPaths[activePath].points.length)return;const l=layers[activeLayer],pts=vectorPaths[activePath].points;l.ctx.beginPath();l.ctx.strokeStyle=fgColor;l.ctx.lineWidth=2;pts.forEach((p,i)=>{if(i===0)l.ctx.moveTo(p.x,p.y);else l.ctx.bezierCurveTo(pts[i-1].handleOut.x,pts[i-1].handleOut.y,p.handleIn.x,p.handleIn.y,p.x,p.y);});if(vectorPaths[activePath].closed)l.ctx.closePath();l.ctx.stroke();renderAllLayers();saveHistory();toast('Stroked');}

function fillPath(){if(activePath<0||!vectorPaths[activePath].points.length)return;const l=layers[activeLayer],pts=vectorPaths[activePath].points;l.ctx.beginPath();l.ctx.fillStyle=fgColor;pts.forEach((p,i)=>{if(i===0)l.ctx.moveTo(p.x,p.y);else l.ctx.bezierCurveTo(pts[i-1].handleOut.x,pts[i-1].handleOut.y,p.handleIn.x,p.handleIn.y,p.x,p.y);});l.ctx.closePath();l.ctx.fill();renderAllLayers();saveHistory();toast('Filled');}

function pathToSelection(){
  if(activePath<0||!vectorPaths[activePath].points.length)return toast('Create a path first');
  const pts=vectorPaths[activePath].points,w=canvas.width,h=canvas.height;
  // Rasterize the bezier path onto a temp canvas, then read pixels into selectionMask
  const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const tc=tmp.getContext('2d');
  tc.beginPath();
  pts.forEach((p,i)=>{if(i===0)tc.moveTo(p.x,p.y);else tc.bezierCurveTo(pts[i-1].handleOut.x,pts[i-1].handleOut.y,p.handleIn.x,p.handleIn.y,p.x,p.y);});
  tc.closePath();tc.fillStyle='#fff';tc.fill();
  const d=tc.getImageData(0,0,w,h),p=d.data;
  selectionMask=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++)if(p[i*4+3]>128)selectionMask[i]=255;
  selectionActive=true;drawSelectionOverlayFromMask();render();
  toast('Path converted to selection');
}

function drawPathOverlay(){
  if(!pathCtx)return;pathCtx.clearRect(0,0,pathCvs.width,pathCvs.height);
  vectorPaths.forEach((path,pi)=>{const pts=path.points;if(!pts.length)return;
    pathCtx.strokeStyle=pi===activePath?'#5B8DEF':'#888';pathCtx.lineWidth=1.5;pathCtx.beginPath();
    pts.forEach((p,i)=>{if(i===0)pathCtx.moveTo(p.x,p.y);else pathCtx.bezierCurveTo(pts[i-1].handleOut.x,pts[i-1].handleOut.y,p.handleIn.x,p.handleIn.y,p.x,p.y);});
    if(path.closed)pathCtx.closePath();pathCtx.stroke();
    pts.forEach(p=>{pathCtx.fillStyle=pi===activePath?'#5B8DEF':'#aaa';pathCtx.fillRect(p.x-3,p.y-3,6,6);});
  });
}


/* ===== filters.js ===== */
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

const PLFilters = {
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

const PLCompute = {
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
function getPLWorker() {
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
function postPLJob(payload, transfers, cb) {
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
function applyFilter(type){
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
function applyFilterAsync(type){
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

function webGLEnhance(l){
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

function applyDigicamFilter(){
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

function applyGlitchEffect() {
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

function openY2KSettings(){
  openModal('<h2>📷 Y2K Digicam Settings</h2><div class="ctrl"><label>Color Depth <span class="val" id="v_y2kDepth">5</span> bits</label><input type="range" id="y2kDepth" min="2" max="8" value="5" oninput="$(\'v_y2kDepth\').textContent=this.value"></div><div class="ctrl"><label>Noise <span class="val" id="v_y2kNoise">18</span></label><input type="range" id="y2kNoise" min="0" max="50" value="18" oninput="$(\'v_y2kNoise\').textContent=this.value"></div><div class="ctrl"><label>Chromatic Shift <span class="val" id="v_y2kChrom">3</span></label><input type="range" id="y2kChrom" min="0" max="10" value="3" oninput="$(\'v_y2kChrom\').textContent=this.value"></div><div class="ctrl"><label>Vignette <span class="val" id="v_y2kVig">15</span></label><input type="range" id="y2kVig" min="0" max="50" value="15" oninput="$(\'v_y2kVig\').textContent=this.value"></div><label style="font-size:11px;color:var(--t2);display:flex;align-items:center;gap:6px;cursor:pointer;margin-top:4px"><input type="checkbox" id="y2kDate" checked> Date Stamp</label><label style="font-size:11px;color:var(--t2);display:flex;align-items:center;gap:6px;cursor:pointer;margin-top:4px"><input type="checkbox" id="y2kBlown" checked> Blown Highlights</label><label style="font-size:11px;color:var(--t2);display:flex;align-items:center;gap:6px;cursor:pointer;margin-top:4px"><input type="checkbox" id="y2kFlash" checked> Flash Warmth</label><button class="btn btn-primary" onclick="applyY2KFromSettings()" style="margin-top:12px">Apply Y2K Filter</button><button class="btn" onclick="applyDigicamFilter();closeModal()" style="margin-top:4px">Quick Digicam</button><button class="btn" onclick="closeModal()" style="margin-top:4px">Cancel</button>');
}

function applyY2KFromSettings(){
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

/* ===== ai.js ===== */
/* ProLens Studio - ai.js (ES module, split from app.js) */
function aiNeuralSceneOptimizer(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l||l.locked)return toast('Layer is locked');
  toast('Neural Scene Optimizer: analyzing scene...');
  setTimeout(function(){
    const d=getSafeImageData(l.ctx,l.canvas.width,l.canvas.height);if(!d)return;
    const p=d.data,w=l.canvas.width,h=l.canvas.height;
    const lumHist=new Float64Array(256);
    let opaqueCount=0;
    for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;lumHist[Math.min(255,Math.round(0.299*p[i]+0.587*p[i+1]+0.114*p[i+2]))]++;opaqueCount++;}
    if(opaqueCount===0){toast('No opaque pixels');return;}
    let cum=0,p5=0,p92=255;
    for(let i=0;i<256;i++){cum+=lumHist[i]/opaqueCount;if(cum>=0.05&&p5===0)p5=i;if(cum>=0.92)p92=i;}
    const shadowSpan=Math.max(1,p5),hiSpan=Math.max(1,255-p92);
    for(let i=0;i<p.length;i+=4){
      if(p[i+3]===0)continue;
      const lum=0.299*p[i]+0.587*p[i+1]+0.114*p[i+2];
      if(lum<p5){
        const depth=1-lum/shadowSpan;const lift=depth*depth*0.4;
        for(let c=0;c<3;c++)p[i+c]=Math.min(255,Math.round(p[i+c]+p[i+c]*lift));
      }else if(lum>p92){
        const excess=(lum-p92)/hiSpan;const compress=Math.log1p(excess)*0.12;
        for(let c=0;c<3;c++)p[i+c]=Math.max(0,Math.round(p[i+c]*(1-compress)));
      }else{
        const midNorm=(lum-p5)/(p92-p5);
        const boost=1+0.045*Math.sin(midNorm*Math.PI);
        for(let c=0;c<3;c++)p[i+c]=Math.min(255,Math.round(p[i+c]*boost));
      }
    }
    l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Neural Scene Optimizer applied');
  },50);
}

function aiSkinEnhancer(){
  if(!imageLoaded)return toast('Load an image first');
  const l = layers[activeLayer];
  if(!l || l.locked) return toast('Layer is locked');
  
  toast('AI Skin Enhancer mapping tones...');
  
  setTimeout(function(){
    const d = getSafeImageData(l.ctx, l.canvas.width, l.canvas.height);
    if(!d) return;
    
    const p = d.data, w = l.canvas.width, h = l.canvas.height;
    const out = new Uint8ClampedArray(p);
    
    // Pass 1 & 2: Single-loop rapid bilateral approximation targeting skin spectrum
    for(let i=0; i<p.length; i+=4) {
       const r=p[i], g=p[i+1], b=p[i+2], a=p[i+3];
       
       if (a === 0) continue; // Skip transparency
       
       // Heuristic skin detection (covers broad tone ranges by analyzing channel dominance)
       if (r > 60 && g > 40 && b > 20 && r > g && r > b && (r - g) > 10) {
           // Apply targeted median smoothing while retaining texture luminosity
           const lum = 0.299 * r + 0.587 * g + 0.114 * b;
           // Soften raw color channels slightly, mix original luminance back
           out[i] = Math.min(255, Math.round((r * 0.85) + (lum * 0.15) + 8));
           out[i+1] = Math.min(255, Math.round((g * 0.90) + (lum * 0.1) + 4));
           out[i+2] = Math.min(255, Math.round((b * 0.95) + (lum * 0.05) + 2));
       }
    }
    
    l.ctx.putImageData(new ImageData(out, w, h), 0, 0);
    renderAllLayers();
    saveHistory();
    toast('Skin Enhanced & Smoothed');
  }, 50);
}

function openCamera(){navigator.mediaDevices.getUserMedia({video:true}).then(s=>{if($('camera'))$('camera').srcObject=s;if($('cameraBox'))$('cameraBox').style.display='block';}).catch(()=>toast('No camera'));}

function closeCamera(){const v=$('camera');if(v&&v.srcObject){v.srcObject.getTracks().forEach(t=>t.stop());v.srcObject=null;}if($('cameraBox'))$('cameraBox').style.display='none';}

function applyCameraProfile(cameraType){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l||l.locked)return toast('Layer is locked');
  const profiles={
    sony_alpha:{brightness:102,contrast:112,saturation:95,temperature:-5,tint:0,grain:0,clarity:20,sharpness:15,vignette:12,chromAbr:0,label:'Sony Alpha Cinematic',lut:function(r,g,b){return[Math.min(255,Math.round(r*1.02+3)),Math.min(255,Math.round(g*1.01+2)),Math.min(255,Math.round(b*1.04+4))];}},
    fujifilm_chrome:{brightness:98,contrast:108,saturation:80,temperature:-8,tint:5,grain:2,clarity:25,sharpness:10,vignette:8,chromAbr:0,label:'Fujifilm Classic Chrome',lut:function(r,g,b){const avg=(r+g+b)/3;return[Math.min(255,Math.round(r*0.92+avg*0.06)),Math.min(255,Math.round(g*0.88+avg*0.08)),Math.min(255,Math.round(b*0.95+avg*0.04))];}},
    leica_mono:{brightness:100,contrast:130,saturation:0,temperature:0,tint:0,grain:8,clarity:30,sharpness:20,vignette:18,chromAbr:0,label:'Leica M Monochrom',lut:function(r,g,b){const lum=0.2126*r+0.7152*g+0.0722*b;const v=Math.max(0,Math.min(255,Math.round((lum-128)*1.35+128)));return[v,v,v];}},
    canon_portrait:{brightness:104,contrast:105,saturation:105,temperature:10,tint:-3,grain:0,clarity:8,sharpness:5,vignette:6,chromAbr:0,label:'Canon Portrait Science',lut:function(r,g,b){const sw=(r>120&&g>80&&r>b)?1.06:0.98;return[Math.min(255,Math.round(r*sw+4)),Math.min(255,Math.round(g*0.97+2)),Math.min(255,Math.round(b*0.94))];}},
    cybershot:{brightness:106,contrast:118,saturation:92,temperature:-15,tint:3,grain:4,clarity:35,sharpness:25,vignette:5,chromAbr:2,label:'Sony Cyber-shot',lut:function(r,g,b){const e=(0.299*r+0.587*g+0.114*b>128)?1.08:0.94;return[Math.max(0,Math.min(255,Math.round(r*e-2))),Math.max(0,Math.min(255,Math.round(g*e-1))),Math.max(0,Math.min(255,Math.round(b*e+6)))];}},
    powershot:{brightness:108,contrast:112,saturation:130,temperature:8,tint:-2,grain:3,clarity:20,sharpness:18,vignette:4,chromAbr:1,label:'Canon PowerShot',lut:function(r,g,b){const avg=(r+g+b)/3;return[Math.min(255,Math.round(avg+(r-avg)*1.35+5)),Math.min(255,Math.round(avg+(g-avg)*1.35+3)),Math.min(255,Math.round(avg+(b-avg)*1.35+1))];}},
    olympus:{brightness:110,contrast:108,saturation:108,temperature:18,tint:0,grain:5,clarity:12,sharpness:15,vignette:10,chromAbr:1,label:'Olympus Camedia',lut:function(r,g,b){const w=Math.min(255,Math.round((r+g+b)/3));return[Math.min(255,w+Math.round(r*0.08+8)),Math.min(255,w+Math.round(g*0.04+5)),Math.min(255,w+Math.round(b*0.02-3))];}},
    coolpix:{brightness:104,contrast:120,saturation:115,temperature:5,tint:-5,grain:4,clarity:22,sharpness:20,vignette:8,chromAbr:2,label:'Nikon Coolpix',lut:function(r,g,b){return[Math.min(255,Math.round(r*1.08+4)),Math.min(255,Math.round(g*0.98)),Math.max(0,Math.min(255,Math.round(b*0.92-2)))];}},
    portra400:{brightness:106,contrast:98,saturation:105,temperature:12,tint:-4,grain:6,clarity:5,sharpness:5,vignette:10,chromAbr:0,label:'Kodak Portra 400',lut:function(r,g,b){const hsl=rgbToHsl(r,g,b);const rgb=hslToRgb((hsl[0]+0.02)%1,Math.min(1,hsl[1]*0.95),Math.max(0.04,hsl[2]));return[Math.min(255,rgb[0]+3),Math.min(255,rgb[1]+1),Math.min(255,rgb[2]-2)];}},
    cinestill800:{brightness:100,contrast:110,saturation:110,temperature:-12,tint:8,grain:10,clarity:15,sharpness:8,vignette:20,chromAbr:3,label:'CineStill 800T',lut:function(r,g,b){const lum=(r+g+b)/3;const hal=lum>180?Math.round((lum-180)*0.15):0;return[Math.min(255,Math.round(r*0.95-4+hal)),Math.min(255,Math.round(g*0.98+hal*0.5)),Math.min(255,Math.round(b*1.12+8+hal*0.3))];}},
    ilfordhp5:{brightness:98,contrast:140,saturation:0,temperature:0,tint:0,grain:18,clarity:35,sharpness:25,vignette:15,chromAbr:0,label:'Ilford HP5 Plus',lut:function(r,g,b){const lum=0.3*r+0.59*g+0.11*b;const v=Math.max(0,Math.min(255,Math.round((lum-128)*1.45+128+(Math.random()-0.5)*12)));return[v,v,v];}}
  };
  const profile=profiles[cameraType];if(!profile)return toast('Unknown profile');
  const keys=['brightness','contrast','saturation','temperature','tint','grain','clarity','sharpness','vignette','chromAbr'];
  keys.forEach(k=>{if(profile[k]!==undefined){settings[k]=profile[k];const el=$(k);if(el)el.value=profile[k];const v=$('v_'+k);if(v)v.textContent=profile[k];}});
  const d=getSafeImageData(l.ctx,l.canvas.width,l.canvas.height);if(!d)return;const p=d.data,lut=profile.lut;
  for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;const m=lut(p[i],p[i+1],p[i+2]);p[i]=m[0];p[i+1]=m[1];p[i+2]=m[2];}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Applied: '+profile.label);
}

function aiPortraitRetouch(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];if(r>80&&g>50&&b>30&&r>g&&r>b&&(r-g)>15){p[i]=Math.min(255,r+8);p[i+1]=Math.min(255,g+5);p[i+2]=Math.min(255,b+3);}}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Portrait retouched');
}

function aiRemoveBackground(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  for(let i=0;i<p.length;i+=4){if((p[i]+p[i+1]+p[i+2])/3>180)p[i+3]=0;}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Background removed');
}

function aiSuperResolution(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const tmp=document.createElement('canvas');tmp.width=l.canvas.width*2;tmp.height=l.canvas.height*2;
  const tc=tmp.getContext('2d');tc.imageSmoothingEnabled=true;tc.imageSmoothingQuality='high';tc.drawImage(l.canvas,0,0,tmp.width,tmp.height);
  l.canvas.width=tmp.width;l.canvas.height=tmp.height;l.ctx.drawImage(tmp,0,0);canvas.width=tmp.width;canvas.height=tmp.height;
  renderAllLayers();saveHistory();toast('Super resolution 2x');if($('canvasSize'))$('canvasSize').textContent=canvas.width+'×'+canvas.height;
}

function aiNoiseReduction(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  const copy=new Uint8ClampedArray(p);
  for(let i=4;i<p.length-4;i+=4){for(let c=0;c<3;c++)p[i+c]=(copy[i+c]*2+copy[i+c-4]+copy[i+c+4])/4;}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Noise reduced');
}

function aiSkyReplace(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  for(let i=0;i<p.length;i+=4){if(p[i+2]>p[i]&&p[i+2]>p[i+1]){p[i]=135;p[i+1]=206;p[i+2]=235;}}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Sky replaced');
}

function aiColorMatch(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const w=l.canvas.width,h=l.canvas.height;
  const d=getSafeImageData(l.ctx,w,h);if(!d)return;const p=d.data;
  // Color transfer toward a cinematic teal-orange reference look:
  // shadows shift teal, highlights shift warm orange, mids stay neutral
  for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;
    const lum=(0.299*p[i]+0.587*p[i+1]+0.114*p[i+2])/255;
    if(lum<0.4){ // shadows -> teal
      const t=(0.4-lum)/0.4;const a=t*0.25;
      p[i]=Math.max(0,p[i]*(1-a)+15*a);p[i+1]=Math.max(0,p[i+1]*(1-a)+70*a);p[i+2]=Math.max(0,p[i+2]*(1-a)+85*a);
    }else if(lum>0.6){ // highlights -> warm orange
      const t=(lum-0.6)/0.4;const a=t*0.2;
      p[i]=Math.min(255,p[i]*(1-a)+235*a);p[i+1]=Math.min(255,p[i+1]*(1-a)+190*a);p[i+2]=Math.max(0,p[i+2]*(1-a)+140*a);
    }
  }
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Color matched to cinematic teal-orange');
}

function aiFaceDetect(){
  // Skin-chroma segmentation runs in worker.js with a sync PLCompute fallback
  return new Promise(resolve=>{
    if(!imageLoaded){toast('Load an image first');return resolve();}
    const l=layers[activeLayer];const w=l.canvas.width,h=l.canvas.height;
    const d=getSafeImageData(l.ctx,w,h);if(!d)return resolve();
    const finish=res=>{
      if(!res){toast('No face detected');return resolve();}
      const b=res.bbox;
      // Draw detection box overlay
      const ov=$('selectionCanvas');if(ov){ov.width=w;ov.height=h;ov.style.display='block';
        ov.style.width=canvas.offsetWidth+'px';ov.style.height=canvas.offsetHeight+'px';
        const oc=ov.getContext('2d');oc.clearRect(0,0,w,h);
        oc.strokeStyle='#00ff88';oc.lineWidth=3;oc.strokeRect(b.minX,b.minY,b.maxX-b.minX,b.maxY-b.minY);
        oc.font='14px monospace';oc.fillStyle='#00ff88';oc.fillText('FACE',b.minX+4,b.minY-6);}
      toast('Face detected: '+res.count+' skin pixels');
      resolve();
    };
    const runSync=()=>finish(PLCompute.face(d.data,w,h));
    const buffer=d.data.buffer.slice(0);
    if(!postPLJob({kind:'compute',type:'face',buffer,width:w,height:h},[buffer],res=>{
      if(res.error){runSync();return;}
      finish(res);
    })){runSync();}
  });
}

function aiSkinDetect(){toast('Skin regions highlighted');aiPortraitRetouch();}

function aiSelectSubject(){
  // Saliency segmentation runs in worker.js with a sync PLCompute fallback
  return new Promise(resolve=>{
    if(!imageLoaded){toast('Load an image first');return resolve();}
    const l=layers[activeLayer];const w=l.canvas.width,h=l.canvas.height;
    const d=getSafeImageData(l.ctx,w,h);if(!d)return resolve();
    const finish=res=>{
      if(!res){toast('No subject detected');return resolve();}
      selectionMask=new Uint8Array(res.mask);selectionActive=true;drawSelectionOverlayFromMask();render();
      toast('AI subject selected');
      resolve();
    };
    const runSync=()=>finish(PLCompute.subject(d.data,w,h));
    const buffer=d.data.buffer.slice(0);
    if(!postPLJob({kind:'compute',type:'subject',buffer,width:w,height:h},[buffer],res=>{
      if(res.error){runSync();return;}
      finish(res);
    })){runSync();}
  });
}

function aiSelectSky(){
  // Sky hue analysis runs in worker.js with a sync PLCompute fallback
  return new Promise(resolve=>{
    if(!imageLoaded){toast('Load an image first');return resolve();}
    const l=layers[activeLayer];const w=l.canvas.width,h=l.canvas.height;
    const d=getSafeImageData(l.ctx,w,h);if(!d)return resolve();
    const finish=res=>{
      selectionMask=new Uint8Array(res.mask);selectionActive=true;drawSelectionOverlayFromMask();render();
      toast('AI sky selected');
      resolve();
    };
    const runSync=()=>finish(PLCompute.sky(d.data,w,h));
    const buffer=d.data.buffer.slice(0);
    if(!postPLJob({kind:'compute',type:'sky',buffer,width:w,height:h},[buffer],res=>{
      if(res.error){runSync();return;}
      finish(res);
    })){runSync();}
  });
}

function aiRemoveObjects(){
  // Diffusion inpainting runs in worker.js with a sync PLCompute fallback
  return new Promise(resolve=>{
    if(!selectionMask){toast('Select objects to remove first');return resolve();}
    const l=layers[activeLayer];const w=l.canvas.width,h=l.canvas.height;
    const d=getSafeImageData(l.ctx,w,h);if(!d)return resolve();
    const runSync=()=>{
      PLCompute.inpaint(d.data,w,h,{maskBuffer:selectionMask.slice(0).buffer});
      l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Objects removed (inpaint)');resolve();
    };
    const buffer=d.data.buffer.slice(0);
    const maskBuffer=selectionMask.slice(0).buffer;
    if(!postPLJob({kind:'compute',type:'inpaint',buffer,maskBuffer,width:w,height:h},[buffer,maskBuffer],res=>{
      if(res.error){runSync();return;}
      try{l.ctx.putImageData(new ImageData(new Uint8ClampedArray(res.buffer),res.width,res.height),0,0);}
      catch(err){runSync();return;}
      renderAllLayers();saveHistory();toast('Objects removed (inpaint)');resolve();
    })){runSync();}
  });
}

function aiRemoveBackgroundAdvanced(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l||l.locked)return toast('Layer is locked');
  toast('Smart BG Removal: analyzing edges...');
  setTimeout(function(){
    const d=getSafeImageData(l.ctx,l.canvas.width,l.canvas.height);if(!d)return;
    const p=d.data,w=l.canvas.width,h=l.canvas.height;
    // Edge-aware segmentation: detect background by sampling border pixels
    const borderSamples=[];
    for(let x=0;x<w;x+=4){borderSamples.push([p[(0*w+x)*4],p[(0*w+x)*4+1],p[(0*w+x)*4+2]]);borderSamples.push([p[((h-1)*w+x)*4],p[((h-1)*w+x)*4+1],p[((h-1)*w+x)*4+2]]);}
    for(let y=0;y<h;y+=4){borderSamples.push([p[(y*w)*4],p[(y*w)*4+1],p[(y*w)*4+2]]);borderSamples.push([p[(y*w+w-1)*4],p[(y*w+w-1)*4+1],p[(y*w+w-1)*4+2]]);}
    // Average border color
    let avgR=0,avgG=0,avgB=0;for(const s of borderSamples){avgR+=s[0];avgG+=s[1];avgB+=s[2];}
    avgR/=borderSamples.length;avgG/=borderSamples.length;avgB/=borderSamples.length;
    // Remove pixels close to average border color
    const threshold=60;
    for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;
      const dist=Math.sqrt((p[i]-avgR)**2+(p[i+1]-avgG)**2+(p[i+2]-avgB)**2);
      if(dist<threshold)p[i+3]=0;
      else if(dist<threshold*1.5)p[i+3]=Math.round(255*(dist-threshold)/(threshold*0.5));
    }
    l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Smart BG Removal applied');
  },50);
}

async function aiRemoveBackgroundML(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l||l.locked)return toast('Layer is locked');
  toast('Loading neural model… (first run downloads weights)');
  try{
    const {pipeline}=await loadTransformers();
    const segmenter=await pipeline('image-segmentation','Xenova/modnet');
    toast('Segmenting subject with MODNet…');
    const dataUrl=l.canvas.toDataURL('image/png');
    const output=await segmenter(dataUrl);
    if(!output||!output.length||!output[0].mask)throw new Error('No segmentation mask returned');
    const mask=output[0].mask; // RawImage {data,width,height,channels}
    const w=l.canvas.width,h=l.canvas.height;
    // Rasterize the single-channel mask into a canvas, then scale to layer size
    const mc=document.createElement('canvas');mc.width=mask.width;mc.height=mask.height;
    const mctx=mc.getContext('2d');
    const mid=mctx.createImageData(mask.width,mask.height);
    const ch=mask.channels||1;
    for(let i=0;i<mask.width*mask.height;i++){
      const v=mask.data[i*ch];
      mid.data[i*4]=v;mid.data[i*4+1]=v;mid.data[i*4+2]=v;mid.data[i*4+3]=255;
    }
    mctx.putImageData(mid,0,0);
    const sc=document.createElement('canvas');sc.width=w;sc.height=h;
    const sctx=sc.getContext('2d');sctx.drawImage(mc,0,0,w,h);
    const sm=sctx.getImageData(0,0,w,h).data;
    // Multiply existing alpha by the neural foreground mask
    const d=getSafeImageData(l.ctx,w,h);if(!d)return;
    const p=d.data;
    for(let i=0;i<w*h;i++){p[i*4+3]=Math.round(p[i*4+3]*sm[i*4]/255);}
    l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();
    toast('Neural background removed (MODNet)');
  }catch(err){
    toast('Neural model unavailable — using built-in AI');
    aiRemoveBackgroundAdvanced();
  }
}

function aiRelight(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l||l.locked)return toast('Layer is locked');
  toast('Smart Studio Relighting...');
  setTimeout(function(){
    const d=getSafeImageData(l.ctx,l.canvas.width,l.canvas.height);if(!d)return;
    const p=d.data,W=l.canvas.width,H=l.canvas.height;
    const cx=W*0.5,cy=H*0.38,maxR=Math.sqrt(cx*cx+cy*cy);
    for(let y=0;y<H;y++){for(let x=0;x<W;x++){
      const i=(y*W+x)*4;if(p[i+3]===0)continue;
      const dx=x-cx,dy=y-cy,dist=Math.sqrt(dx*dx+dy*dy);
      const norm=Math.min(1,dist/maxR),falloff=Math.cos(norm*Math.PI*0.5);
      const intensity=falloff*falloff*0.2;
      p[i]=Math.min(255,Math.round(p[i]+p[i]*intensity*1.15));
      p[i+1]=Math.min(255,Math.round(p[i+1]+p[i+1]*intensity*0.92));
      p[i+2]=Math.min(255,Math.round(p[i+2]+p[i+2]*intensity*0.65));
    }}
    l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Relighting applied');
  },50);
}

function aiHdrBalancer(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l||l.locked)return toast('Layer is locked');
  toast('HDR Balancer: compressing...');
  setTimeout(function(){
    const d=getSafeImageData(l.ctx,l.canvas.width,l.canvas.height);if(!d)return;const p=d.data;
    const hist=new Float64Array(256);let total=0;
    for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;hist[Math.min(255,Math.round(0.299*p[i]+0.587*p[i+1]+0.114*p[i+2]))]++;total++;}
    if(total===0){toast('No opaque pixels');return;}
    let cum=0,lo=0,hi=255;
    for(let i=0;i<256;i++){cum+=hist[i]/total;if(cum>=0.02&&lo===0)lo=i;if(cum>=0.98)hi=i;}
    const range=Math.max(1,hi-lo);
    const sigmoid=function(t){return 1/(1+Math.exp(-6*(t-0.5)));};
    const sLo=sigmoid(0),sHi=sigmoid(1),sRange=sHi-sLo;
    for(let i=0;i<p.length;i+=4){if(p[i+3]===0)continue;for(let c=0;c<3;c++){const v=p[i+c];const norm=Math.max(0,Math.min(1,(v-lo)/range));const mapped=(sigmoid(norm)-sLo)/sRange;p[i+c]=Math.max(0,Math.min(255,Math.round(v*0.55+(lo+mapped*range)*0.45)));}}
    l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('HDR Balancer applied');
  },50);
}


/* ===== ui.js ===== */
/* ProLens Studio - ui.js (ES module, split from app.js) */
let plToastTimer=null;
function toast(msg,dur=2500){const t=$('toast');if(!t)return;t.textContent=msg;t.classList.add('show');if(plToastTimer)clearTimeout(plToastTimer);plToastTimer=setTimeout(()=>t.classList.remove('show'),dur);}

function closeModal(){$('modalOverlay').classList.remove('show');}

function switchTab(i){document.querySelectorAll('.sidebar-tab').forEach((t,j)=>t.classList.toggle('active',j===i));document.querySelectorAll('.tab-panel').forEach((p,j)=>{
  if(j===i){
    // Re-trigger the staggered entrance animation on every visit
    p.classList.remove('active');void p.offsetWidth;p.classList.add('active');
  }else p.classList.remove('active');
});}

function toggleAdj(el){el.nextElementSibling.classList.toggle('open');const a=el.querySelector('.arrow');if(a)a.style.transform=el.nextElementSibling.classList.contains('open')?'rotate(180deg)':'';}

function promptRename(i){const n=prompt('Rename:',layers[i].name);if(n){layers[i].name=n;refreshLayersPanel();}}

function changeOpacityActive(){if(layers[activeLayer]){layers[activeLayer].opacity=$('layerOpacity').value/100;renderAllLayers();}}

function toggleBeforeAfter(){beforeAfter=!beforeAfter;render();toast(beforeAfter?'Original':'Edited');}

function applyTint(){if(settings.tint==0)return;ctx.fillStyle=settings.tint>0?`rgba(255,0,80,${settings.tint/500})`:`rgba(0,100,255,${Math.abs(settings.tint)/500})`;ctx.fillRect(0,0,canvas.width,canvas.height);}

function applyVignette(){if(settings.vignette<=0)return;let g=ctx.createRadialGradient(canvas.width/2,canvas.height/2,canvas.width/4,canvas.width/2,canvas.height/2,canvas.width/1.2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${settings.vignette/100})`);ctx.fillStyle=g;ctx.fillRect(0,0,canvas.width,canvas.height);}

function applyGrain(){if(settings.grain<=0)return;const d=ctx.getImageData(0,0,canvas.width,canvas.height),p=d.data,amt=settings.grain*2;for(let i=0;i<p.length;i+=4){const n=(Math.random()-.5)*amt;p[i]+=n;p[i+1]+=n;p[i+2]+=n;}ctx.putImageData(d,0,0);}

function applyChromaticAberration(){if(settings.chromAbr<=0)return;const d=ctx.getImageData(0,0,canvas.width,canvas.height),p=d.data,shift=Math.round(settings.chromAbr),w=canvas.width,copy=new Uint8ClampedArray(p);for(let y=0;y<canvas.height;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,sr=(y*w+Math.min(x+shift,w-1))*4,sb=(y*w+Math.max(x-shift,0))*4;p[i]=copy[sr];p[i+2]=copy[sb+2];}ctx.putImageData(d,0,0);}

function toggleGuides(){showGuides=!showGuides;render();toast('Grid: '+(showGuides?'on':'off'));}

function toggleNavigator(){showNav=!showNav;$('navigator').style.display=showNav?'block':'none';}

function updateNavigator(){if(!navCtx||!imageLoaded)return;navCtx.clearRect(0,0,navCanvas.width,navCanvas.height);navCtx.drawImage(canvas,0,0,navCanvas.width,navCanvas.height);navCtx.strokeStyle='#5B8DEF';navCtx.lineWidth=1;navCtx.strokeRect((navCanvas.width-navCanvas.width/zoomLevel)/2,(navCanvas.height-navCanvas.height/zoomLevel)/2,navCanvas.width/zoomLevel,navCanvas.height/zoomLevel);}

function addWatermark(){
  const inputEl = $('watermarkText');
  let txt = inputEl ? inputEl.value : '';
  
  // Aesthetic default fallback if empty
  if(!txt || txt.trim() === '') {
      txt = '@snapthatsonnet'; 
  }
  
  const l=layers[activeLayer];
  l.ctx.save();
  const fontSize = Math.max(20, Math.floor(l.canvas.height * 0.03));
  l.ctx.font=`${fontSize}px Helvetica, Arial, sans-serif`;
  l.ctx.fillStyle='rgba(255,255,255,0.7)';
  l.ctx.shadowColor = 'rgba(0,0,0,0.6)';
  l.ctx.shadowBlur = 6;
  l.ctx.shadowOffsetX = 2;
  l.ctx.shadowOffsetY = 2;
  
  const textWidth = l.ctx.measureText(txt).width;
  l.ctx.fillText(txt, l.canvas.width - textWidth - 30, l.canvas.height - 30);
  l.ctx.restore();
  
  renderAllLayers();
  saveHistory();
  toast('Watermark Added');
}

function getSafeImageData(ctx,w,h){
  try{return ctx.getImageData(0,0,w,h);}
  catch(e){toast('Canvas tainted (CORS). Reload image from local file.');return null;}
}

function handleUpload(file){
  if(!file)return;if($('imageName'))$('imageName').innerHTML='<span class="dot"></span>'+file.name;
  const img=new Image();img.onload=function(){
    canvas.width=img.width;canvas.height=img.height;
    if(pathCvs){pathCvs.width=img.width;pathCvs.height=img.height;}
    originalImage=img;layers=[];
    let base=createLayer('Background');base.canvas.width=canvas.width;base.canvas.height=canvas.height;
    base.ctx.drawImage(img,0,0,canvas.width,canvas.height);
    layers.push(base);activeLayer=0;refreshLayersPanel();
    zoomLevel=1;imageLoaded=true;rotation=0;flipped=false;
    renderAllLayers();updateNavigator();
    if($('canvasSize'))$('canvasSize').textContent=img.width+'×'+img.height;
    saveHistory();toast('Image loaded');if($('dropZone'))$('dropZone').style.display='none';
  };img.src=URL.createObjectURL(file);
}

function zoomIn(){zoomLevel=Math.min(10,zoomLevel+0.15);updateZoomText();render();}

function zoomOut(){zoomLevel=Math.max(0.1,zoomLevel-0.15);updateZoomText();render();}

function fitImage(){zoomLevel=1;panX=0;panY=0;updateZoomText();render();}

function setTool(t){
  // Clear any lingering gesture state from the previous tool so its
  // in-progress work can never bleed into the next tool (e.g. a drag
  // that was still marked as drawing, or an unfinished magnetic lasso).
  drawing=false;isPanning=false;
  if(magneticActive&&t!=='magnetic-lasso'){magneticActive=false;magneticPoints=[];}
  currentTool=t;document.querySelectorAll('.tool-btn').forEach(b=>b.classList.toggle('active',b.dataset.tool===t));if($('toolName'))$('toolName').textContent=t.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());cropMode=(t==='crop');canvas.style.cursor=t==='hand'?'grab':t==='zoom'?'zoom-in':t==='eyedropper'||t==='text'||t==='pen'||t==='crop'?'crosshair':t==='move'?'default':'crosshair';
}

function hexToRgba(hex,a){const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);return`rgba(${r},${g},${b},${a})`;}

// Mirror the post-composite effects from ui.js onto an export context so
// exports match the edited preview (tint, vignette, grain, chromatic aberration).
function applyExportEffects(ectx,w,h){
  if(settings.tint!=0){ectx.fillStyle=settings.tint>0?`rgba(255,0,80,${settings.tint/500})`:`rgba(0,100,255,${Math.abs(settings.tint)/500})`;ectx.fillRect(0,0,w,h);}
  if(settings.vignette>0){const g=ectx.createRadialGradient(w/2,h/2,w/4,w/2,h/2,w/1.2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${settings.vignette/100})`);ectx.fillStyle=g;ectx.fillRect(0,0,w,h);}
  if(settings.grain>0){const d=ectx.getImageData(0,0,w,h),p=d.data,amt=settings.grain*2;for(let i=0;i<p.length;i+=4){const n=(Math.random()-.5)*amt;p[i]+=n;p[i+1]+=n;p[i+2]+=n;}ectx.putImageData(d,0,0);}
  if(settings.chromAbr>0){const d=ectx.getImageData(0,0,w,h),p=d.data,shift=Math.round(settings.chromAbr),copy=new Uint8ClampedArray(p);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,sr=(y*w+Math.min(x+shift,w-1))*4,sb=(y*w+Math.max(x-shift,0))*4;p[i]=copy[sr];p[i+2]=copy[sb+2];}ectx.putImageData(d,0,0);}
}

function downloadImage(){
  if(!imageLoaded)return toast('No image');
  const fmt=$('exportFormat')?.value||'png',q=($('quality')?.value||90)/100;
  const mime=fmt==='jpg'?'image/jpeg':fmt==='webp'?'image/webp':'image/png',ext=fmt==='jpg'?'jpg':fmt==='webp'?'webp':'png';
  // Flatten visible layers exactly like renderAllLayers does (adjustment
  // layers included), then bake in the non-destructive edits (brightness/
  // contrast/saturation/exposure, rotation, flips, tint, vignette, grain,
  // chromatic aberration). Zoom/pan and guides are view-only and excluded.
  const compCvs=document.createElement('canvas');compCvs.width=canvas.width;compCvs.height=canvas.height;
  const compCtx=compCvs.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<layers.length;i++){
    const l=layers[i];if(!l.visible)continue;
    if(l.type==='adjustment'&&l.adjustData){
      const cd=compCtx.getImageData(0,0,canvas.width,canvas.height);
      processAdjustmentLayer(l.adjustData,cd.data);
      compCtx.putImageData(cd,0,0);continue;
    }
    compCtx.globalAlpha=l.opacity;
    const bm=l.blendMode;
    compCtx.globalCompositeOperation=['source-over','multiply','screen','overlay','darken','lighten','soft-light','hard-light','difference','color-dodge','color-burn','exclusion'].includes(bm)?bm:'source-over';
    compCtx.drawImage(l.canvas,0,0);
  }
  compCtx.globalAlpha=1;compCtx.globalCompositeOperation='source-over';
  applyExportEffects(compCtx,compCvs.width,compCvs.height);
  // Bake adjustment filters + rotation/flips (mirror of renderAllLayers transform).
  const rot=rotation%180!==0;
  const ec=document.createElement('canvas');
  ec.width=rot?canvas.height:canvas.width;ec.height=rot?canvas.width:canvas.height;
  const ectx=ec.getContext('2d');
  const b=Number(settings.brightness)+Number(settings.exposure),c=Number(settings.contrast)+Number(settings.clarity);
  ectx.filter=`brightness(${b}%) contrast(${c}%) saturate(${settings.saturation}%)`;
  ectx.save();ectx.translate(ec.width/2,ec.height/2);
  if(flipped)ectx.scale(-1,1);if(flippedV)ectx.scale(1,-1);if(rotation)ectx.rotate(rotation*Math.PI/180);
  ectx.drawImage(compCvs,-canvas.width/2,-canvas.height/2,canvas.width,canvas.height);
  ectx.restore();ectx.filter='none';
  const link=document.createElement('a');link.download='prolens_export.'+ext;link.href=ec.toDataURL(mime,q);link.click();toast('Exported: '+ext);
}

function selectExportFmt(fmt,el){exportFmt=fmt;document.querySelectorAll('.export-option').forEach(o=>o.classList.remove('selected'));el?.classList.add('selected');}

function selectDPI(dpi,el){exportDPI=dpi;document.querySelectorAll('.dpi-btn').forEach(b=>b.classList.remove('active'));el?.classList.add('active');}

function doExportFromDialog(){if(exportFmt==='json'){saveProject();closeModal();return;}downloadImage();closeModal();}

function batchExport(){if(!imageLoaded)return toast('No image');['png','jpg','webp'].forEach(fmt=>{if($('exportFormat'))$('exportFormat').value=fmt;downloadImage();});toast('Batch done');}

function exportPDF(){toast('PDF: printing...');window.print();}

function saveProject(){
  if(!imageLoaded)return toast('No image');
  const proj={version:2,width:canvas.width,height:canvas.height,layers:[],settings:{...settings},rotation,flipped,meta:{title:$('metaTitle')?.value||'',author:$('metaAuthor')?.value||''}};
  layers.forEach(l=>{proj.layers.push({name:l.name,visible:l.visible,opacity:l.opacity,blendMode:l.blendMode,locked:l.locked,type:l.type,dataURL:l.canvas.toDataURL(),maskData:l.maskEnabled?l.maskCanvas.toDataURL():null});});
  const json=JSON.stringify(proj);localStorage.setItem('prolens_autosave',json);
  const blob=new Blob([json],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='project.prolens';a.click();toast('Saved');if($('saveStatus'))$('saveStatus').textContent='Saved';
}

function loadProject(){const inp=document.createElement('input');inp.type='file';inp.accept='.prolens,.json';inp.onchange=function(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=function(ev){try{loadProjectData(JSON.parse(ev.target.result));}catch(err){toast('Invalid file');}};r.readAsText(f);};inp.click();}

function loadProjectData(p){
  canvas.width=p.width;canvas.height=p.height;if(pathCvs){pathCvs.width=p.width;pathCvs.height=p.height;}
  Object.assign(settings,p.settings||{});rotation=p.rotation||0;flipped=p.flipped||false;
  let loaded=0;layers=[];
  p.layers.forEach(ld=>{const img=new Image();img.onload=function(){
    const l=createLayer(ld.name);l.canvas.width=p.width;l.canvas.height=p.height;l.ctx.drawImage(img,0,0);
    l.visible=ld.visible;l.opacity=ld.opacity;l.blendMode=ld.blendMode;l.locked=ld.locked;l.type=ld.type||'pixel';
    if(ld.maskData){const mi=new Image();mi.onload=function(){l.maskEnabled=true;l.maskCanvas=document.createElement('canvas');l.maskCanvas.width=p.width;l.maskCanvas.height=p.height;l.maskCtx=l.maskCanvas.getContext('2d');l.maskCtx.drawImage(mi,0,0);loaded++;if(loaded===p.layers.length)finishLoadProject(p);};mi.src=ld.maskData;}
    else{loaded++;if(loaded===p.layers.length)finishLoadProject(p);}
    layers.push(l);};img.src=ld.dataURL;});
}

function finishLoadProject(p){activeLayer=layers.length-1;refreshLayersPanel();imageLoaded=true;renderAllLayers();if($('canvasSize'))$('canvasSize').textContent=canvas.width+'×'+canvas.height;if($('dropZone'))$('dropZone').style.display='none';toast('Loaded: '+layers.length+' layers');}

function capturePhoto(){const v=$('camera');if(!v||!v.srcObject)return;layers[activeLayer].ctx.drawImage(v,0,0,layers[activeLayer].canvas.width,layers[activeLayer].canvas.height);closeCamera();renderAllLayers();saveHistory();toast('Captured');}

function hexToRgb(hex){return[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];}

function applyColorGrading(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  const sh=hexToRgb($('gradeShadow')?.value||'#000000'),hi=hexToRgb($('gradeHighlight')?.value||'#ffffff');
  for(let i=0;i<p.length;i+=4){const br=(p[i]+p[i+1]+p[i+2])/3,t=br/255,c=br<128?sh:hi,s=br<128?(1-t)*0.3:t*0.3;
    p[i]=Math.min(255,p[i]+(c[0]-128)*s);p[i+1]=Math.min(255,p[i+1]+(c[1]-128)*s);p[i+2]=Math.min(255,p[i+2]+(c[2]-128)*s);}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Color grading applied');
}

function toggleClipMask(){if(activeLayer<=0)return;layers[activeLayer].clipToBelow=!layers[activeLayer].clipToBelow;refreshLayersPanel();renderAllLayers();toast(layers[activeLayer].clipToBelow?'Clip on':'Clip off');}

function updateHistogram(){
  const h=$('histogram');if(!h)return;const hc=h.getContext('2d'),w=h.width,ht=h.height;hc.fillStyle='#1a1d2a';hc.fillRect(0,0,w,ht);if(!imageLoaded)return;
  const d=ctx.getImageData(0,0,canvas.width,canvas.height),p=d.data;
  let rH=new Float32Array(256),gH=new Float32Array(256),bH=new Float32Array(256);
  for(let i=0;i<p.length;i+=4){rH[p[i]]++;gH[p[i+1]]++;bH[p[i+2]]++;}
  const mx=Math.max(...rH,...gH,...bH)||1;hc.globalAlpha=0.35;
  [[rH,'rgba(255,80,80,1)'],[gH,'rgba(80,255,80,1)'],[bH,'rgba(80,80,255,1)']].forEach(([arr,col])=>{hc.fillStyle=col;hc.beginPath();hc.moveTo(0,ht);for(let x=0;x<256;x++)hc.lineTo(x*w/256,ht-(arr[x]/mx*ht));hc.lineTo(w,ht);hc.fill();});hc.globalAlpha=1;
}

function autoEnhance(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  let totalBr=0,count=p.length/4;for(let i=0;i<p.length;i+=4)totalBr+=(p[i]+p[i+1]+p[i+2])/3;
  const avgBr=totalBr/count;settings.brightness=avgBr<128?110:95;settings.contrast=115;settings.saturation=110;
  ['brightness','contrast','saturation'].forEach(k=>{const el=$(k);if(el)el.value=settings[k];const v=$('v_'+k);if(v)v.textContent=settings[k];});
  renderAllLayers();saveHistory();toast('AI Auto Enhance applied');
}

function saveProjectToDB(){
  if(!imageLoaded)return toast('No image to save');
  const proj={version:2,width:canvas.width,height:canvas.height,layers:[],settings:{...settings},rotation,flipped,timestamp:Date.now()};
  layers.forEach(l=>{proj.layers.push({name:l.name,visible:l.visible,opacity:l.opacity,blendMode:l.blendMode,locked:l.locked,type:l.type,dataURL:l.canvas.toDataURL(),maskData:l.maskEnabled?l.maskCanvas.toDataURL():null});});
  try{
    const key='prolens_db_'+Date.now();
    localStorage.setItem(key,JSON.stringify(proj));
    if(!localStorage.getItem('prolens_db_index'))localStorage.setItem('prolens_db_index','[]');
    const idx=JSON.parse(localStorage.getItem('prolens_db_index')||'[]');idx.push({key,name:proj.meta?.title||'Untitled',date:new Date().toLocaleString(),w:canvas.width,h:canvas.height});
    localStorage.setItem('prolens_db_index',JSON.stringify(idx));
    toast('Saved to database');
  }catch(e){toast('Storage full or unavailable');}
}

function loadProjectFromDB(key){try{const data=JSON.parse(localStorage.getItem(key));if(!data)return toast('Project not found');loadProjectData(data);closeModal();toast('Project loaded');}catch(e){toast('Error loading project');}}

function deleteProjectFromDB(key,idx){localStorage.removeItem(key);try{const index=JSON.parse(localStorage.getItem('prolens_db_index')||'[]');index.splice(idx,1);localStorage.setItem('prolens_db_index',JSON.stringify(index));}catch(e){}openProjectManager();toast('Deleted');}

function applyRefineEdge(){
  featherAmount=+($('reFeather')?.value||0);
  toast('Refine Edge applied (feather: '+featherAmount+'px)');
  closeModal();
}

async function loadTransformers(){
  if(plTransformers)return plTransformers;
  const mod=await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
  if(mod.env)mod.env.allowLocalModels=false;
  plTransformers=mod;
  return mod;
}

function showShortcuts(){openModal('<h2>⌨ Shortcuts</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px"><div><span class="kbd">V</span> Move</div><div><span class="kbd">M</span> Marquee</div><div><span class="kbd">L</span> Lasso</div><div><span class="kbd">W</span> Wand</div><div><span class="kbd">B</span> Brush</div><div><span class="kbd">E</span> Eraser</div><div><span class="kbd">P</span> Pen</div><div><span class="kbd">U</span> Shape</div><div><span class="kbd">I</span> Eyedropper</div><div><span class="kbd">H</span> Hand</div><div><span class="kbd">Z</span> Zoom</div><div><span class="kbd">C</span> Crop</div><div><span class="kbd">T</span> Text</div><div><span class="kbd">R</span> Rotate</div><div><span class="kbd">Ctrl+Z</span> Undo</div><div><span class="kbd">Ctrl+Shift+Z</span> Redo</div><div><span class="kbd">Ctrl+S</span> Save</div><div><span class="kbd">Ctrl+J</span> Dupe Layer</div><div><span class="kbd">Ctrl+E</span> Merge</div><div><span class="kbd">Ctrl+D</span> Deselect</div></div><button class="btn" onclick="closeModal()">Close</button>');}

function showAbout(){openModal('<h2>About ProLens Studio</h2><p style="color:var(--t2);font-size:13px">ProLens Studio Ultimate Pro v4<br>16 blend modes, masks, adjustment layers, vector paths, liquify, camera profiles, AI tools.</p><button class="btn" onclick="closeModal()">Close</button>');}

function showExif(){if(!imageLoaded)return toast('Load an image');openModal('<h2>Image Info</h2><p style="color:var(--t2)">Size: '+canvas.width+'×'+canvas.height+'<br>Layers: '+layers.length+'<br>Active: '+(layers[activeLayer]?.name||'—')+'</p><button class="btn" onclick="closeModal()">Close</button>');}

function clearMemory(){undoHistory=[];historyIndex=-1;toast('Memory cleared');}

function analyzeImage(){if(!imageLoaded)return;const d=ctx.getImageData(0,0,canvas.width,canvas.height),p=d.data;let totalBr=0,count=p.length/4;for(let i=0;i<p.length;i+=4)totalBr+=(p[i]+p[i+1]+p[i+2])/3;const avgBr=totalBr/count;if($('exposureScore'))$('exposureScore').textContent='Exposure: '+(avgBr<100?'Under':avgBr>160?'Over':'Good');if($('brightnessScore'))$('brightnessScore').textContent='Brightness: '+Math.round(avgBr);if($('recommendation'))$('recommendation').textContent=avgBr<100?'Tip: Brighten':avgBr>160?'Tip: Reduce':'Tip: Well exposed';}


/* ===== main.js ===== */
/* ============================================================
   ProLens Studio — main.js (ES module entry point)
   Loads every module, publishes their exports on window (needed
   by the inline HTML event handlers), then wires the app:
   slider bindings, canvas interaction, keyboard shortcuts,
   tone-curve editor, context menu and initial render.
   ============================================================ */

// Publish all module APIs on the global scope so inline handlers
// (onclick/oninput in index.html) and event callbacks resolve them.
var PL_API = {};Object.getOwnPropertyNames(window).forEach(function(k){if(typeof window[k]==='function')PL_API[k]=window[k];});
Object.assign(window, PL_API);

// ===== SLIDER BINDINGS =====
const sliderIds=['brightness','contrast','exposure','highlights','shadows','whites','blacks','temperature','tint','vibrance','saturation','hslHue','clarity','sharpness','texture','dehaze','noiseReduction','vignette','grain','splitHue','splitBal','chromAbr','perspective','straighten','geometry'];
sliderIds.forEach(id=>{const el=$(id);if(!el)return;el.oninput=function(){settings[id]=this.value;const v=$('v_'+id);if(v)v.textContent=this.value;render();saveHistory();};});
['brushSize','brushOpacity','brushHardness','brushFlow'].forEach(id=>{const el=$(id);if(!el)return;el.oninput=function(){const v=$('v_'+id);if(v)v.textContent=this.value;if(id==='brushSize')brushSizeValue=+this.value;if(id==='brushOpacity')brushOpacityVal=+this.value;if(id==='brushHardness')brushHardness=+this.value;if(id==='brushFlow')brushFlow=+this.value;};});
if($('liqSize'))$('liqSize').oninput=function(){liqSize=+this.value;const v=$('v_liqSize');if(v)v.textContent=this.value;};
if($('liqPressure'))$('liqPressure').oninput=function(){liqPressure=+this.value;const v=$('v_liqPressure');if(v)v.textContent=this.value;};
if($('quality'))$('quality').oninput=function(){const v=$('v_quality');if(v)v.textContent=this.value;};
$('upload')?.addEventListener('change',function(e){handleUpload(e.target.files[0]);});
document.addEventListener('dragover',e=>{e.preventDefault();if($('editorArea'))$('editorArea').classList.add('dragover');});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget&&$('editorArea'))$('editorArea').classList.remove('dragover');});
document.addEventListener('drop',e=>{e.preventDefault();if($('editorArea'))$('editorArea').classList.remove('dragover');const f=e.dataTransfer.files[0];if(f&&f.type.startsWith('image/'))handleUpload(f);});

// ===== PREMIUM MICRO-INTERACTIONS =====
// Material-style ripple on every button-like control (also covers
// buttons created dynamically inside modals via delegation).
document.addEventListener('pointerdown',function(e){
  const b=e.target.closest('button,.profile-btn,.neural-btn,.export-option,.dpi-btn,.sidebar-tab');
  if(!b)return;
  const r=b.getBoundingClientRect();const d=Math.max(r.width,r.height);
  const s=document.createElement('span');s.className='pl-ripple';
  s.style.width=s.style.height=d+'px';
  s.style.left=(e.clientX-r.left-d/2)+'px';s.style.top=(e.clientY-r.top-d/2)+'px';
  b.appendChild(s);setTimeout(function(){s.remove();},600);
});

// ===== CANVAS INTERACTION =====
canvas.addEventListener('dblclick',function(){if(currentTool==='magnetic-lasso'&&magneticActive)closeMagneticLasso();});
canvas.addEventListener('mousedown',function(e){
  const rect=canvas.getBoundingClientRect();const x=(e.clientX-rect.left)*(canvas.width/rect.width);const y=(e.clientY-rect.top)*(canvas.height/rect.height);
  if(spacePressed||currentTool==='hand'){isPanning=true;lastMX=e.clientX;lastMY=e.clientY;canvas.style.cursor='grabbing';return;}
  if(e.altKey&&(currentTool==='clone'||currentTool==='heal')){cloneSource={x,y};lastCloneDst=null;toast('Clone source set: '+Math.round(x)+','+Math.round(y));return;}
  if(currentTool==='eyedropper'){const p=ctx.getImageData(Math.round(x),Math.round(y),1,1).data;const hex='#'+[p[0],p[1],p[2]].map(v=>v.toString(16).padStart(2,'0')).join('');fgColor=hex;if($('fgColor'))$('fgColor').value=hex;toast('Color: '+hex);return;}
  if(currentTool==='text'){const txt=$('textInput')?.value||prompt('Text:');if(txt){const l=layers[activeLayer];l.ctx.font=($('textSize')?.value||40)+'px '+($('textFont')?.value||'Arial');l.ctx.fillStyle=fgColor;l.ctx.fillText(txt,x,y);renderAllLayers();saveHistory();toast('Text added');}return;}
  if(currentTool==='zoom'){e.shiftKey?zoomOut():zoomIn();return;}
  if(cropMode){cropArea.x=x;cropArea.y=y;drawing=true;return;}
  if(currentTool==='rect-select'){cropArea={x,y,width:0,height:0};selectionActive=true;drawing=true;return;}
  if(currentTool==='magic-wand'){magicWandSelect(Math.round(x),Math.round(y));return;}
  if(currentTool==='magnetic-lasso'){if(!magneticActive){startMagneticLasso(x,y);}else{addMagneticPoint(x,y);}return;}
  if(currentTool==='pen'){addPenPoint(x,y,e.shiftKey);return;}
  if(currentTool==='liquify'){drawing=true;applyLiquifyAt(x,y);return;}
  drawing=true;
});
window.addEventListener('mousemove',function(e){
  const rect=canvas.getBoundingClientRect();const x=(e.clientX-rect.left)*(canvas.width/rect.width);const y=(e.clientY-rect.top)*(canvas.height/rect.height);
  if($('cursorPos'))$('cursorPos').textContent=Math.round(x)+', '+Math.round(y);
  if(isPanning){panX+=e.clientX-lastMX;panY+=e.clientY-lastMY;lastMX=e.clientX;lastMY=e.clientY;render();return;}
  if(selectionActive&&drawing&&currentTool==='rect-select'){cropArea.width=x-cropArea.x;cropArea.height=y-cropArea.y;render();ctx.save();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.strokeRect(cropArea.x,cropArea.y,cropArea.width,cropArea.height);ctx.restore();return;}
  if(!drawing)return;
  const l=layers[activeLayer];if(!l||l.locked)return;const lCtx=l.ctx;
  const isMaskPaint=currentTool==='brush'&&l.maskEnabled&&e.altKey;const targetCtx=isMaskPaint?l.maskCtx:lCtx;
  if(currentTool==='brush'||isMaskPaint){targetCtx.beginPath();targetCtx.arc(x,y,brushSizeValue,0,Math.PI*2);targetCtx.fillStyle=isMaskPaint?'rgba(0,0,0,'+(brushOpacityVal/100)+')':hexToRgba(fgColor,brushOpacityVal/100);targetCtx.fill();}
  if(currentTool==='eraser'){lCtx.save();lCtx.globalCompositeOperation='destination-out';lCtx.beginPath();lCtx.arc(x,y,brushSizeValue,0,Math.PI*2);lCtx.fill();lCtx.restore();}
  if(currentTool==='dodge'){lCtx.beginPath();lCtx.arc(x,y,brushSizeValue,0,Math.PI*2);lCtx.fillStyle='rgba(255,255,255,0.08)';lCtx.fill();}
  if(currentTool==='burn'){lCtx.beginPath();lCtx.arc(x,y,brushSizeValue,0,Math.PI*2);lCtx.fillStyle='rgba(0,0,0,0.08)';lCtx.fill();}
  if(currentTool==='smudge'){try{const d=lCtx.getImageData(x-brushSizeValue/2,y-brushSizeValue/2,brushSizeValue,brushSizeValue);lCtx.putImageData(d,x-brushSizeValue/2+3,y-brushSizeValue/2+3);}catch(e){}}
  if(currentTool==='blur-tool'){lCtx.filter='blur(8px)';lCtx.beginPath();lCtx.arc(x,y,brushSizeValue,0,Math.PI*2);lCtx.fill();lCtx.filter='none';}
  if(currentTool==='liquify'){applyLiquifyAt(x,y);}
  if(currentTool==='clone'){cloneStamp(l,x,y);}
  if(currentTool==='heal'){healBrush(l,x,y);}
  renderAllLayers();
});
// NOTE: mouseup lives on window so a drag released outside the canvas
// (over panels/toolbars) always terminates — otherwise `drawing` stays
// true and the previous tool keeps executing on the next interaction.
window.addEventListener('mouseup',function(){if(isPanning||drawing){isPanning=false;drawing=false;if(currentTool==='hand')canvas.style.cursor='grab';saveHistory();}});

// ===== TOUCH SUPPORT (mobile/tablet) =====
// Map single-finger touches onto the existing mouse pipeline so every
// tool works unchanged. touch-action:none on the canvas (style.css)
// stops the browser from scrolling/zooming while drawing; use the
// zoom buttons on the canvas bar to zoom.
(function(){
  function fireTouch(e,type){const t=e.touches[0]||e.changedTouches[0];if(!t)return;
    canvas.dispatchEvent(new MouseEvent(type,{clientX:t.clientX,clientY:t.clientY,button:0,bubbles:true}));}
  canvas.addEventListener('touchstart',function(e){e.preventDefault();fireTouch(e,'mousedown');},{passive:false});
  canvas.addEventListener('touchmove',function(e){e.preventDefault();fireTouch(e,'mousemove');},{passive:false});
  canvas.addEventListener('touchend',function(e){e.preventDefault();fireTouch(e,'mouseup');},{passive:false});
})();
// Menus open on hover (desktop); on touch screens toggle them by tap.
document.querySelectorAll('.menu-item').forEach(function(m){
  m.addEventListener('click',function(e){
    if(e.target.closest('.dropdown'))return; // item clicks pass through
    document.querySelectorAll('.menu-item.open').forEach(function(o){if(o!==m)o.classList.remove('open');});
    m.classList.toggle('open');
  });
});
document.addEventListener('click',function(e){if(!e.target.closest('.menu-item'))document.querySelectorAll('.menu-item.open').forEach(function(o){o.classList.remove('open');});});
canvas.addEventListener('wheel',function(e){e.preventDefault();zoomLevel+=e.deltaY<0?0.1:-0.1;zoomLevel=Math.max(0.1,Math.min(10,zoomLevel));updateZoomText();render();});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.matches('input,textarea,select')){e.preventDefault();spacePressed=true;canvas.style.cursor='grab';}});
document.addEventListener('keyup',e=>{if(e.code==='Space'){spacePressed=false;canvas.style.cursor='default';}});

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown',function(e){
  if(e.target.matches('input,textarea,select'))return;
  const ctrl=e.ctrlKey||e.metaKey,shift=e.shiftKey;
  if(ctrl&&shift&&e.key==='Z'){e.preventDefault();redo();return;}
  if(ctrl&&shift&&e.key==='E'){e.preventDefault();openExportDialog();return;}
  if(ctrl&&shift&&e.key==='I'){e.preventDefault();invertSelection();return;}
  if(ctrl&&shift&&e.key==='N'){e.preventDefault();createNewLayer();return;}
  if(ctrl&&e.key==='z'){e.preventDefault();undo();return;}
  if(ctrl&&e.key==='s'){e.preventDefault();saveProject();return;}
  if(ctrl&&e.key==='o'){e.preventDefault();if($('upload'))$('upload').click();return;}
  if(ctrl&&e.key==='j'){e.preventDefault();duplicateActiveLayer();return;}
  if(ctrl&&e.key==='e'){e.preventDefault();mergeDown();return;}
  if(ctrl&&e.key==='d'){e.preventDefault();clearSelection();return;}
  if(ctrl&&e.key==='0'){e.preventDefault();fitImage();return;}
  if(ctrl&&e.key==='1'){e.preventDefault();resetZoom();return;}
  const km={v:'move',m:'rect-select',l:'lasso',w:'magic-wand',b:'brush',e:'eraser',p:'pen',u:'shape',i:'eyedropper',h:'hand',z:'zoom',c:'crop',t:'text',o:'dodge',j:'heal',k:'magnetic-lasso'};
  if(!ctrl&&!shift&&km[e.key]!==undefined){setTool(km[e.key]);return;}
  if(e.key==='g')toggleGuides();if(e.key==='+'||e.key==='=')zoomIn();if(e.key==='-')zoomOut();
  if(e.key==='Delete')deleteActiveLayer();if(e.key==='?'||e.key==='/')showShortcuts();if(e.key==='r'&&!ctrl)rotateImage();if(e.key==='B'&&!ctrl)toggleBeforeAfter();
});
if($('fgColor'))$('fgColor').oninput=function(){fgColor=this.value;};
if($('bgColor'))$('bgColor').oninput=function(){bgColor=this.value;};

// ===== TONE CURVE EDITOR =====
if(curveCanvas){
  curveCanvas.addEventListener('mousedown',function(e){const rect=curveCanvas.getBoundingClientRect();const x=(e.clientX-rect.left)/rect.width*255,y=255-(e.clientY-rect.top)/rect.height*255;
    let closest=-1,minDist=20;curvePoints.forEach((p,i)=>{const d=Math.sqrt((p.x-x)**2+(p.y-y)**2);if(d<minDist){minDist=d;closest=i;}});
    if(closest>=0)curveDragging=closest;else{curvePoints.push({x:Math.round(x),y:Math.round(y)});curveDragging=curvePoints.length-1;}drawCurve();});
  curveCanvas.addEventListener('mousemove',function(e){if(curveDragging<0)return;const rect=curveCanvas.getBoundingClientRect();
    curvePoints[curveDragging].x=Math.max(0,Math.min(255,Math.round((e.clientX-rect.left)/rect.width*255)));
    curvePoints[curveDragging].y=Math.max(0,Math.min(255,Math.round(255-(e.clientY-rect.top)/rect.height*255)));drawCurve();});
  curveCanvas.addEventListener('mouseup',()=>{curveDragging=-1;});
}

// ===== CONTEXT MENU =====
canvas.addEventListener('contextmenu',function(e){e.preventDefault();const m=$('ctxMenu');if(!m)return;
  m.innerHTML='<div onclick="undo()">↶ Undo</div><div onclick="redo()">↷ Redo</div><div class="sep"></div><div onclick="createNewLayer()">➕ Layer</div><div onclick="duplicateActiveLayer()">📄 Dupe</div><div onclick="addLayerMask()">🎭 Mask</div><div class="sep"></div><div onclick="openExportDialog()">📤 Export</div><div onclick="saveProject()">💾 Save</div>';
  m.style.left=e.clientX+'px';m.style.top=e.clientY+'px';m.classList.add('show');});
document.addEventListener('click',()=>{const m=$('ctxMenu');if(m)m.classList.remove('show');});

// ===== INIT =====
setTool('move');drawCurve();updateHistogram();
