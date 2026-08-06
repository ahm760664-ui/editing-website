/* ProLens Studio - ui.js (ES module, split from app.js) */
import './state.js';
let plToastTimer=null;
export function toast(msg,dur=2500){const t=$('toast');if(!t)return;t.textContent=msg;t.classList.add('show');if(plToastTimer)clearTimeout(plToastTimer);plToastTimer=setTimeout(()=>t.classList.remove('show'),dur);}

export function closeModal(){$('modalOverlay').classList.remove('show');}

export function switchTab(i){document.querySelectorAll('.sidebar-tab').forEach((t,j)=>t.classList.toggle('active',j===i));document.querySelectorAll('.tab-panel').forEach((p,j)=>{
  if(j===i){
    // Re-trigger the staggered entrance animation on every visit
    p.classList.remove('active');void p.offsetWidth;p.classList.add('active');
  }else p.classList.remove('active');
});}

export function toggleAdj(el){el.nextElementSibling.classList.toggle('open');const a=el.querySelector('.arrow');if(a)a.style.transform=el.nextElementSibling.classList.contains('open')?'rotate(180deg)':'';}

export function promptRename(i){const n=prompt('Rename:',layers[i].name);if(n){layers[i].name=n;refreshLayersPanel();}}

export function changeOpacityActive(){if(layers[activeLayer]){layers[activeLayer].opacity=$('layerOpacity').value/100;renderAllLayers();}}

export function toggleBeforeAfter(){beforeAfter=!beforeAfter;render();toast(beforeAfter?'Original':'Edited');}

export function applyTint(){if(settings.tint==0)return;ctx.fillStyle=settings.tint>0?`rgba(255,0,80,${settings.tint/500})`:`rgba(0,100,255,${Math.abs(settings.tint)/500})`;ctx.fillRect(0,0,canvas.width,canvas.height);}

export function applyVignette(){if(settings.vignette<=0)return;let g=ctx.createRadialGradient(canvas.width/2,canvas.height/2,canvas.width/4,canvas.width/2,canvas.height/2,canvas.width/1.2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${settings.vignette/100})`);ctx.fillStyle=g;ctx.fillRect(0,0,canvas.width,canvas.height);}

export function applyGrain(){if(settings.grain<=0)return;const d=ctx.getImageData(0,0,canvas.width,canvas.height),p=d.data,amt=settings.grain*2;for(let i=0;i<p.length;i+=4){const n=(Math.random()-.5)*amt;p[i]+=n;p[i+1]+=n;p[i+2]+=n;}ctx.putImageData(d,0,0);}

export function applyChromaticAberration(){if(settings.chromAbr<=0)return;const d=ctx.getImageData(0,0,canvas.width,canvas.height),p=d.data,shift=Math.round(settings.chromAbr),w=canvas.width,copy=new Uint8ClampedArray(p);for(let y=0;y<canvas.height;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,sr=(y*w+Math.min(x+shift,w-1))*4,sb=(y*w+Math.max(x-shift,0))*4;p[i]=copy[sr];p[i+2]=copy[sb+2];}ctx.putImageData(d,0,0);}

export function toggleGuides(){showGuides=!showGuides;render();toast('Grid: '+(showGuides?'on':'off'));}

export function toggleNavigator(){showNav=!showNav;$('navigator').style.display=showNav?'block':'none';}

export function updateNavigator(){if(!navCtx||!imageLoaded)return;navCtx.clearRect(0,0,navCanvas.width,navCanvas.height);navCtx.drawImage(canvas,0,0,navCanvas.width,navCanvas.height);navCtx.strokeStyle='#5B8DEF';navCtx.lineWidth=1;navCtx.strokeRect((navCanvas.width-navCanvas.width/zoomLevel)/2,(navCanvas.height-navCanvas.height/zoomLevel)/2,navCanvas.width/zoomLevel,navCanvas.height/zoomLevel);}

export function addWatermark(){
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

export function getSafeImageData(ctx,w,h){
  try{return ctx.getImageData(0,0,w,h);}
  catch(e){toast('Canvas tainted (CORS). Reload image from local file.');return null;}
}

export function handleUpload(file){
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

export function zoomIn(){zoomLevel=Math.min(10,zoomLevel+0.15);updateZoomText();render();}

export function zoomOut(){zoomLevel=Math.max(0.1,zoomLevel-0.15);updateZoomText();render();}

export function fitImage(){zoomLevel=1;panX=0;panY=0;updateZoomText();render();}

export function setTool(t){
  // Clear any lingering gesture state from the previous tool so its
  // in-progress work can never bleed into the next tool (e.g. a drag
  // that was still marked as drawing, or an unfinished magnetic lasso).
  drawing=false;isPanning=false;
  if(magneticActive&&t!=='magnetic-lasso'){magneticActive=false;magneticPoints=[];}
  currentTool=t;document.querySelectorAll('.tool-btn').forEach(b=>b.classList.toggle('active',b.dataset.tool===t));if($('toolName'))$('toolName').textContent=t.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());cropMode=(t==='crop');canvas.style.cursor=t==='hand'?'grab':t==='zoom'?'zoom-in':t==='eyedropper'||t==='text'||t==='pen'||t==='crop'?'crosshair':t==='move'?'default':'crosshair';
}

export function hexToRgba(hex,a){const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);return`rgba(${r},${g},${b},${a})`;}

// Mirror the post-composite effects from ui.js onto an export context so
// exports match the edited preview (tint, vignette, grain, chromatic aberration).
function applyExportEffects(ectx,w,h){
  if(settings.tint!=0){ectx.fillStyle=settings.tint>0?`rgba(255,0,80,${settings.tint/500})`:`rgba(0,100,255,${Math.abs(settings.tint)/500})`;ectx.fillRect(0,0,w,h);}
  if(settings.vignette>0){const g=ectx.createRadialGradient(w/2,h/2,w/4,w/2,h/2,w/1.2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${settings.vignette/100})`);ectx.fillStyle=g;ectx.fillRect(0,0,w,h);}
  if(settings.grain>0){const d=ectx.getImageData(0,0,w,h),p=d.data,amt=settings.grain*2;for(let i=0;i<p.length;i+=4){const n=(Math.random()-.5)*amt;p[i]+=n;p[i+1]+=n;p[i+2]+=n;}ectx.putImageData(d,0,0);}
  if(settings.chromAbr>0){const d=ectx.getImageData(0,0,w,h),p=d.data,shift=Math.round(settings.chromAbr),copy=new Uint8ClampedArray(p);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,sr=(y*w+Math.min(x+shift,w-1))*4,sb=(y*w+Math.max(x-shift,0))*4;p[i]=copy[sr];p[i+2]=copy[sb+2];}ectx.putImageData(d,0,0);}
}

export function downloadImage(){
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

export function selectExportFmt(fmt,el){exportFmt=fmt;document.querySelectorAll('.export-option').forEach(o=>o.classList.remove('selected'));el?.classList.add('selected');}

export function selectDPI(dpi,el){exportDPI=dpi;document.querySelectorAll('.dpi-btn').forEach(b=>b.classList.remove('active'));el?.classList.add('active');}

export function doExportFromDialog(){if(exportFmt==='json'){saveProject();closeModal();return;}downloadImage();closeModal();}

export function batchExport(){if(!imageLoaded)return toast('No image');['png','jpg','webp'].forEach(fmt=>{if($('exportFormat'))$('exportFormat').value=fmt;downloadImage();});toast('Batch done');}

export function exportPDF(){toast('PDF: printing...');window.print();}

export function saveProject(){
  if(!imageLoaded)return toast('No image');
  const proj={version:2,width:canvas.width,height:canvas.height,layers:[],settings:{...settings},rotation,flipped,meta:{title:$('metaTitle')?.value||'',author:$('metaAuthor')?.value||''}};
  layers.forEach(l=>{proj.layers.push({name:l.name,visible:l.visible,opacity:l.opacity,blendMode:l.blendMode,locked:l.locked,type:l.type,dataURL:l.canvas.toDataURL(),maskData:l.maskEnabled?l.maskCanvas.toDataURL():null});});
  const json=JSON.stringify(proj);localStorage.setItem('prolens_autosave',json);
  const blob=new Blob([json],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='project.prolens';a.click();toast('Saved');if($('saveStatus'))$('saveStatus').textContent='Saved';
}

export function loadProject(){const inp=document.createElement('input');inp.type='file';inp.accept='.prolens,.json';inp.onchange=function(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=function(ev){try{loadProjectData(JSON.parse(ev.target.result));}catch(err){toast('Invalid file');}};r.readAsText(f);};inp.click();}

export function loadProjectData(p){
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

export function finishLoadProject(p){activeLayer=layers.length-1;refreshLayersPanel();imageLoaded=true;renderAllLayers();if($('canvasSize'))$('canvasSize').textContent=canvas.width+'×'+canvas.height;if($('dropZone'))$('dropZone').style.display='none';toast('Loaded: '+layers.length+' layers');}

export function capturePhoto(){const v=$('camera');if(!v||!v.srcObject)return;layers[activeLayer].ctx.drawImage(v,0,0,layers[activeLayer].canvas.width,layers[activeLayer].canvas.height);closeCamera();renderAllLayers();saveHistory();toast('Captured');}

export function hexToRgb(hex){return[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];}

export function applyColorGrading(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  const sh=hexToRgb($('gradeShadow')?.value||'#000000'),hi=hexToRgb($('gradeHighlight')?.value||'#ffffff');
  for(let i=0;i<p.length;i+=4){const br=(p[i]+p[i+1]+p[i+2])/3,t=br/255,c=br<128?sh:hi,s=br<128?(1-t)*0.3:t*0.3;
    p[i]=Math.min(255,p[i]+(c[0]-128)*s);p[i+1]=Math.min(255,p[i+1]+(c[1]-128)*s);p[i+2]=Math.min(255,p[i+2]+(c[2]-128)*s);}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Color grading applied');
}

export function toggleClipMask(){if(activeLayer<=0)return;layers[activeLayer].clipToBelow=!layers[activeLayer].clipToBelow;refreshLayersPanel();renderAllLayers();toast(layers[activeLayer].clipToBelow?'Clip on':'Clip off');}

export function updateHistogram(){
  const h=$('histogram');if(!h)return;const hc=h.getContext('2d'),w=h.width,ht=h.height;hc.fillStyle='#1a1d2a';hc.fillRect(0,0,w,ht);if(!imageLoaded)return;
  const d=ctx.getImageData(0,0,canvas.width,canvas.height),p=d.data;
  let rH=new Float32Array(256),gH=new Float32Array(256),bH=new Float32Array(256);
  for(let i=0;i<p.length;i+=4){rH[p[i]]++;gH[p[i+1]]++;bH[p[i+2]]++;}
  const mx=Math.max(...rH,...gH,...bH)||1;hc.globalAlpha=0.35;
  [[rH,'rgba(255,80,80,1)'],[gH,'rgba(80,255,80,1)'],[bH,'rgba(80,80,255,1)']].forEach(([arr,col])=>{hc.fillStyle=col;hc.beginPath();hc.moveTo(0,ht);for(let x=0;x<256;x++)hc.lineTo(x*w/256,ht-(arr[x]/mx*ht));hc.lineTo(w,ht);hc.fill();});hc.globalAlpha=1;
}

export function autoEnhance(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  let totalBr=0,count=p.length/4;for(let i=0;i<p.length;i+=4)totalBr+=(p[i]+p[i+1]+p[i+2])/3;
  const avgBr=totalBr/count;settings.brightness=avgBr<128?110:95;settings.contrast=115;settings.saturation=110;
  ['brightness','contrast','saturation'].forEach(k=>{const el=$(k);if(el)el.value=settings[k];const v=$('v_'+k);if(v)v.textContent=settings[k];});
  renderAllLayers();saveHistory();toast('AI Auto Enhance applied');
}

export function saveProjectToDB(){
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

export function loadProjectFromDB(key){try{const data=JSON.parse(localStorage.getItem(key));if(!data)return toast('Project not found');loadProjectData(data);closeModal();toast('Project loaded');}catch(e){toast('Error loading project');}}

export function deleteProjectFromDB(key,idx){localStorage.removeItem(key);try{const index=JSON.parse(localStorage.getItem('prolens_db_index')||'[]');index.splice(idx,1);localStorage.setItem('prolens_db_index',JSON.stringify(index));}catch(e){}openProjectManager();toast('Deleted');}

export function applyRefineEdge(){
  featherAmount=+($('reFeather')?.value||0);
  toast('Refine Edge applied (feather: '+featherAmount+'px)');
  closeModal();
}

export async function loadTransformers(){
  if(plTransformers)return plTransformers;
  const mod=await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
  if(mod.env)mod.env.allowLocalModels=false;
  plTransformers=mod;
  return mod;
}

export function showShortcuts(){openModal('<h2>⌨ Shortcuts</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px"><div><span class="kbd">V</span> Move</div><div><span class="kbd">M</span> Marquee</div><div><span class="kbd">L</span> Lasso</div><div><span class="kbd">W</span> Wand</div><div><span class="kbd">B</span> Brush</div><div><span class="kbd">E</span> Eraser</div><div><span class="kbd">P</span> Pen</div><div><span class="kbd">U</span> Shape</div><div><span class="kbd">I</span> Eyedropper</div><div><span class="kbd">H</span> Hand</div><div><span class="kbd">Z</span> Zoom</div><div><span class="kbd">C</span> Crop</div><div><span class="kbd">T</span> Text</div><div><span class="kbd">R</span> Rotate</div><div><span class="kbd">Ctrl+Z</span> Undo</div><div><span class="kbd">Ctrl+Shift+Z</span> Redo</div><div><span class="kbd">Ctrl+S</span> Save</div><div><span class="kbd">Ctrl+J</span> Dupe Layer</div><div><span class="kbd">Ctrl+E</span> Merge</div><div><span class="kbd">Ctrl+D</span> Deselect</div></div><button class="btn" onclick="closeModal()">Close</button>');}

export function showAbout(){openModal('<h2>About ProLens Studio</h2><p style="color:var(--t2);font-size:13px">ProLens Studio Ultimate Pro v4<br>16 blend modes, masks, adjustment layers, vector paths, liquify, camera profiles, AI tools.</p><button class="btn" onclick="closeModal()">Close</button>');}

export function showExif(){if(!imageLoaded)return toast('Load an image');openModal('<h2>Image Info</h2><p style="color:var(--t2)">Size: '+canvas.width+'×'+canvas.height+'<br>Layers: '+layers.length+'<br>Active: '+(layers[activeLayer]?.name||'—')+'</p><button class="btn" onclick="closeModal()">Close</button>');}

export function clearMemory(){undoHistory=[];historyIndex=-1;toast('Memory cleared');}

export function analyzeImage(){if(!imageLoaded)return;const d=ctx.getImageData(0,0,canvas.width,canvas.height),p=d.data;let totalBr=0,count=p.length/4;for(let i=0;i<p.length;i+=4)totalBr+=(p[i]+p[i+1]+p[i+2])/3;const avgBr=totalBr/count;if($('exposureScore'))$('exposureScore').textContent='Exposure: '+(avgBr<100?'Under':avgBr>160?'Over':'Good');if($('brightnessScore'))$('brightnessScore').textContent='Brightness: '+Math.round(avgBr);if($('recommendation'))$('recommendation').textContent=avgBr<100?'Tip: Brighten':avgBr>160?'Tip: Reduce':'Tip: Well exposed';}

