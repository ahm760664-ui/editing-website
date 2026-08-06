/* ============================================================
   ProLens Studio — main.js (ES module entry point)
   Loads every module, publishes their exports on window (needed
   by the inline HTML event handlers), then wires the app:
   slider bindings, canvas interaction, keyboard shortcuts,
   tone-curve editor, context menu and initial render.
   ============================================================ */
import './state.js';
import * as engine from './engine.js';
import * as tools from './tools.js';
import * as filters from './filters.js';
import * as ai from './ai.js';
import * as ui from './ui.js';

// Publish all module APIs on the global scope so inline handlers
// (onclick/oninput in index.html) and event callbacks resolve them.
Object.assign(window, engine, tools, filters, ai, ui);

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
