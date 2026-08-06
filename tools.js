/* ProLens Studio - tools.js (ES module, split from app.js) */
import './state.js';
export function openModal(html){$('modalContent').innerHTML=html;$('modalOverlay').classList.add('show');}

export function drawGuides(){ctx.save();ctx.strokeStyle='rgba(255,255,255,.15)';ctx.lineWidth=1;ctx.setLineDash([4,4]);for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(canvas.width*i/3,0);ctx.lineTo(canvas.width*i/3,canvas.height);ctx.stroke();ctx.beginPath();ctx.moveTo(0,canvas.height*i/3);ctx.lineTo(canvas.width,canvas.height*i/3);ctx.stroke();}ctx.restore();}

export function drawCropBox(){if(!cropArea.width)return;ctx.save();ctx.strokeStyle='#5B8DEF';ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.fillStyle='rgba(0,0,0,0.4)';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.clearRect(cropArea.x,cropArea.y,cropArea.width,cropArea.height);ctx.strokeRect(cropArea.x,cropArea.y,cropArea.width,cropArea.height);ctx.restore();}

export function prepareCrop(ratio){cropMode=true;cropRatio=ratio;if(!imageLoaded)return toast('Load an image first');cropArea={x:canvas.width*0.1,y:canvas.height*0.1,width:canvas.width*0.8,height:ratio?canvas.width*0.8/ratio:canvas.height*0.8};render();toast('Crop ready');}

export function cropSquare(){prepareCrop(1);}
export function cropPortrait(){prepareCrop(4/5);}
export function cropCinema(){prepareCrop(16/9);}
export function cropGolden(){prepareCrop(1.618);}

export function applyCrop(){
  if(!cropArea.width||!imageLoaded)return toast('Set crop area first');
  const sx=Math.max(0,Math.floor(cropArea.x)),sy=Math.max(0,Math.floor(cropArea.y));
  const sw=Math.min(canvas.width-sx,Math.ceil(cropArea.width)),sh=Math.min(canvas.height-sy,Math.ceil(cropArea.height));if(sw<=0||sh<=0)return;
  layers.forEach(l=>{const d=l.ctx.getImageData(sx,sy,sw,sh);l.canvas.width=sw;l.canvas.height=sh;l.ctx.putImageData(d,0,0);if(l.maskEnabled){const md=l.maskCtx.getImageData(sx,sy,sw,sh);l.maskCanvas.width=sw;l.maskCanvas.height=sh;l.maskCtx.putImageData(md,0,0);}});
  canvas.width=sw;canvas.height=sh;if(pathCvs){pathCvs.width=sw;pathCvs.height=sh;}
  cropMode=false;cropArea={x:0,y:0,width:0,height:0};renderAllLayers();saveHistory();toast('Cropped');$('canvasSize').textContent=sw+'×'+sh;
}

export function updateZoomText(){const t=Math.round(zoomLevel*100)+'%';if($('zoomText'))$('zoomText').textContent=t;if($('zoomText2'))$('zoomText2').textContent=t;}

export function cloneStamp(l,dx,dy){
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

export function healBrush(l,dx,dy){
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

export function buildSelectionMaskFromRegion(w,h,regionFn){
  selectionMask=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(regionFn(x,y))selectionMask[y*w+x]=255;}
  selectionActive=true;
}

export function drawSelectionOverlayFromMask(){
  const selCvs=$('selectionCanvas');if(!selCvs||!selectionMask)return;
  const w=canvas.width,h=canvas.height;
  selCvs.width=w;selCvs.height=h;selCvs.style.display='block';
  selCvs.style.width=canvas.offsetWidth+'px';selCvs.style.height=canvas.offsetHeight+'px';
  const sc=selCvs.getContext('2d');sc.clearRect(0,0,w,h);
  const img=sc.createImageData(w,h),d=img.data;
  for(let i=0;i<selectionMask.length;i++){if(selectionMask[i]>0){const o=i*4;d[o]=91;d[o+1]=141;d[o+2]=239;d[o+3]=Math.round(selectionMask[i]*0.35);}}
  sc.putImageData(img,0,0);
}

export function clearSelection(){selectionActive=false;magneticActive=false;magneticPoints=[];selectionMask=null;if($('selectionCanvas'))$('selectionCanvas').style.display='none';render();toast('Deselected');}

export function invertSelection(){
  if(!imageLoaded)return toast('Load an image first');
  const w=canvas.width,h=canvas.height;
  // No active selection -> inverse is "select everything" (Photoshop behavior)
  if(!selectionMask){buildSelectionMaskFromRegion(w,h,()=>true);drawSelectionOverlayFromMask();render();toast('All selected');return;}
  for(let i=0;i<selectionMask.length;i++)selectionMask[i]=255-selectionMask[i];
  selectionActive=true;drawSelectionOverlayFromMask();render();toast('Selection inverted');
}

export function featherSelection(){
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

export function magicWandSelect(startX,startY){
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

export function startMagneticLasso(x,y){
  magneticActive=true;magneticPoints=[{x,y}];
  toast('Magnetic Lasso started — click to add points, double-click to close');
}

export function addMagneticPoint(x,y){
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

export function closeMagneticLasso(){
  if(!magneticActive||magneticPoints.length<3)return toast('Need at least 3 points');
  magneticActive=false;
  selectionActive=true;
  if(pathCtx){pathCtx.clearRect(0,0,pathCvs.width,pathCvs.height);}
  toast('Magnetic Lasso closed — '+magneticPoints.length+' points');
}

export function openExportDialog(){
  openModal('<h2>Advanced Export</h2><div class="export-grid"><div class="export-option" onclick="selectExportFmt(\'png\',this)"><div class="fmt-icon">PNG</div><div class="fmt-name">PNG</div><div class="fmt-desc">Lossless</div></div><div class="export-option" onclick="selectExportFmt(\'jpg\',this)"><div class="fmt-icon">JPEG</div><div class="fmt-name">JPEG</div><div class="fmt-desc">Compressed</div></div><div class="export-option" onclick="selectExportFmt(\'webp\',this)"><div class="fmt-icon">WebP</div><div class="fmt-name">WebP</div><div class="fmt-desc">Modern</div></div><div class="export-option" onclick="selectExportFmt(\'json\',this)"><div class="fmt-icon">JSON</div><div class="fmt-name">JSON/PSD</div><div class="fmt-desc">Project</div></div></div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">DPI</label><div class="dpi-btns"><div class="dpi-btn" onclick="selectDPI(72,this)">72</div><div class="dpi-btn active" onclick="selectDPI(150,this)">150</div><div class="dpi-btn" onclick="selectDPI(300,this)">300</div></div><div class="export-preview" id="exportPreviewInfo">'+canvas.width+'×'+canvas.height+'</div><button class="btn btn-primary" onclick="doExportFromDialog()">Export</button>');
}

export function addTextLayer(){const txt=$('textInput')?.value;if(!txt)return toast('Enter text');const l=layers[activeLayer];l.ctx.font=($('textSize')?.value||40)+'px '+($('textFont')?.value||'Arial');l.ctx.fillStyle=fgColor;l.ctx.fillText(txt,50,100);renderAllLayers();saveHistory();}

export function addShape(type){const l=layers[activeLayer];l.ctx.strokeStyle=fgColor;l.ctx.fillStyle=fgColor+'22';l.ctx.lineWidth=2;
  if(type==='rect'){l.ctx.fillRect(50,50,200,150);l.ctx.strokeRect(50,50,200,150);}
  else if(type==='circle'){l.ctx.beginPath();l.ctx.arc(150,150,75,0,Math.PI*2);l.ctx.fill();l.ctx.stroke();}
  else if(type==='arrow'){l.ctx.beginPath();l.ctx.moveTo(50,150);l.ctx.lineTo(250,150);l.ctx.lineTo(220,130);l.ctx.moveTo(250,150);l.ctx.lineTo(220,170);l.ctx.stroke();}
  renderAllLayers();saveHistory();toast('Shape: '+type);
}

export function openAdjustmentEditor(l){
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

export function drawCurve(){
  if(!curveCanvas)return;const c=curveCanvas.getContext('2d'),w=c.width,h=c.height;
  c.fillStyle='#1a1d2a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=1;
  for(let i=0;i<=4;i++){c.beginPath();c.moveTo(w*i/4,0);c.lineTo(w*i/4,h);c.stroke();c.beginPath();c.moveTo(0,h*i/4);c.lineTo(w,h*i/4);c.stroke();}
  c.strokeStyle='rgba(255,255,255,.15)';c.beginPath();c.moveTo(0,h);c.lineTo(w,0);c.stroke();
  const ch=$('curveChannel')?.value||'rgb';c.strokeStyle=ch==='red'?'#f55':ch==='green'?'#5f5':ch==='blue'?'#55f':'#5B8DEF';c.lineWidth=2;c.beginPath();
  const pts=[...curvePoints].sort((a,b)=>a.x-b.x);
  pts.forEach((p,i)=>{const px=p.x/255*w,py=h-(p.y/255*h);if(i===0)c.moveTo(px,py);else c.lineTo(px,py);});c.stroke();
  pts.forEach(p=>{const px=p.x/255*w,py=h-(p.y/255*h);c.fillStyle='#5B8DEF';c.beginPath();c.arc(px,py,5,0,Math.PI*2);c.fill();});
}

export function openProjectManager(){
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

export function openRefineEdge(){
  if(!selectionActive)return toast('Make a selection first');
  openModal('<h2>🪶 Refine Edge</h2><div class="ctrl"><label>Feather <span class="val" id="v_reFeather">0</span>px</label><input type="range" id="reFeather" min="0" max="50" value="0" oninput="$(\'v_reFeather\').textContent=this.value"></div><div class="ctrl"><label>Smooth <span class="val" id="v_reSmooth">0</span></label><input type="range" id="reSmooth" min="0" max="20" value="0" oninput="$(\'v_reSmooth\').textContent=this.value"></div><div class="ctrl"><label>Contrast <span class="val" id="v_reContrast">0</span></label><input type="range" id="reContrast" min="0" max="100" value="0" oninput="$(\'v_reContrast\').textContent=this.value"></div><div class="ctrl"><label>Edge Shift <span class="val" id="v_reShift">0</span></label><input type="range" id="reShift" min="-50" max="50" value="0" oninput="$(\'v_reShift\').textContent=this.value"></div><button class="btn btn-primary" onclick="applyRefineEdge()" style="margin-top:12px">Apply</button><button class="btn" onclick="closeModal()" style="margin-top:4px">Cancel</button>');
}

export function openShortcutsManager(){
  openModal('<h2>⌨ Keyboard Shortcuts</h2><p style="font-size:11px;color:var(--t3);margin-bottom:12px">Click a shortcut to customize</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px;max-height:300px;overflow-y:auto"><div><span class="kbd">V</span> Move</div><div><span class="kbd">M</span> Marquee</div><div><span class="kbd">L</span> Lasso</div><div><span class="kbd">W</span> Magic Wand</div><div><span class="kbd">B</span> Brush</div><div><span class="kbd">E</span> Eraser</div><div><span class="kbd">P</span> Pen</div><div><span class="kbd">U</span> Shape</div><div><span class="kbd">I</span> Eyedropper</div><div><span class="kbd">H</span> Hand</div><div><span class="kbd">Z</span> Zoom</div><div><span class="kbd">C</span> Crop</div><div><span class="kbd">T</span> Text</div><div><span class="kbd">O</span> Dodge</div><div><span class="kbd">J</span> Heal</div><div><span class="kbd">K</span> Magnetic Lasso</div><div><span class="kbd">R</span> Rotate</div><div><span class="kbd">G</span> Grid</div><div><span class="kbd">Ctrl+Z</span> Undo</div><div><span class="kbd">Ctrl+Shift+Z</span> Redo</div><div><span class="kbd">Ctrl+S</span> Save</div><div><span class="kbd">Ctrl+O</span> Open</div><div><span class="kbd">Ctrl+J</span> Duplicate Layer</div><div><span class="kbd">Ctrl+E</span> Merge Down</div><div><span class="kbd">Ctrl+D</span> Deselect</div><div><span class="kbd">Ctrl+Shift+N</span> New Layer</div><div><span class="kbd">Ctrl+Shift+E</span> Export</div><div><span class="kbd">Space</span> Pan (hold)</div></div><button class="btn" onclick="closeModal()" style="margin-top:12px">Close</button>');
}

export function openLayerStyles(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];if(!l)return;
  const fx=l.effects||{};
  openModal('<h2>✨ Layer Styles — '+l.name+'</h2><div class="fx-row"><label><input type="checkbox" id="fxShadow" '+(fx.dropShadow?'checked':'')+'> Drop Shadow</label></div><div class="fx-row"><label><input type="checkbox" id="fxGlow" '+(fx.outerGlow?'checked':'')+'> Outer Glow</label></div><div class="fx-row"><label><input type="checkbox" id="fxStroke" '+(fx.stroke?'checked':'')+'> Stroke</label></div><div class="ctrl" style="margin-top:8px"><label>Shadow Blur <span class="val" id="v_fxSB">'+(fx.shadowBlur||8)+'</span></label><input type="range" id="fxSB" min="0" max="50" value="'+(fx.shadowBlur||8)+'" oninput="$(\'v_fxSB\').textContent=this.value"></div><div class="ctrl"><label>Stroke Width <span class="val" id="v_fxSW">'+(fx.strokeWidth||2)+'</span></label><input type="range" id="fxSW" min="1" max="20" value="'+(fx.strokeWidth||2)+'" oninput="$(\'v_fxSW\').textContent=this.value"></div><div class="ctrl"><label>Glow Size <span class="val" id="v_fxGS">'+(fx.glowSize||10)+'</span></label><input type="range" id="fxGS" min="0" max="50" value="'+(fx.glowSize||10)+'" oninput="$(\'v_fxGS\').textContent=this.value"></div><button class="btn btn-primary" onclick="applyLayerStyles()" style="margin-top:12px">Apply</button><button class="btn" onclick="closeModal()" style="margin-top:4px">Cancel</button>');
}

export function openTextControls(){
  if(!imageLoaded)return toast('Load an image first');
  openModal('<h2>🎛 Text Controls</h2><div class="ctrl"><label>Font Size <span class="val" id="v_tcSize">'+($('textSize')?.value||40)+'</span>px</label><input type="range" id="tcSize" min="8" max="200" value="'+($('textSize')?.value||40)+'" oninput="$(\'v_tcSize\').textContent=this.value"></div><div class="ctrl"><label>Kerning <span class="val" id="v_tcKern">0</span>px</label><input type="range" id="tcKern" min="-10" max="30" value="0" oninput="$(\'v_tcKern\').textContent=this.value"></div><div class="ctrl"><label>Tracking <span class="val" id="v_tcTrack">0</span></label><input type="range" id="tcTrack" min="-5" max="20" value="0" oninput="$(\'v_tcTrack\').textContent=this.value"></div><div class="ctrl"><label>Baseline Shift <span class="val" id="v_tcBase">0</span></label><input type="range" id="tcBase" min="-50" max="50" value="0" oninput="$(\'v_tcBase\').textContent=this.value"></div><div class="ctrl"><label>Drop Shadow <span class="val" id="v_tcShadow">0</span></label><input type="range" id="tcShadow" min="0" max="20" value="0" oninput="$(\'v_tcShadow\').textContent=this.value"></div><div class="ctrl"><label>Stroke Width <span class="val" id="v_tcStroke">0</span></label><input type="range" id="tcStroke" min="0" max="10" value="0" oninput="$(\'v_tcStroke\').textContent=this.value"></div><select id="tcFont" style="margin-top:8px"><option>Arial</option><option>Georgia</option><option>Inter</option><option>Courier New</option><option>Impact</option><option>Times New Roman</option><option>Verdana</option><option>Trebuchet MS</option></select><input type="text" id="tcText" placeholder="Enter text..." style="margin-top:8px" value="'+($('textInput')?.value||'')+'"><button class="btn btn-primary" onclick="applyTextWithControls()" style="margin-top:12px">Render Text</button><button class="btn" onclick="closeModal()" style="margin-top:4px">Cancel</button>');
}

export function applyTextWithControls(){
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

export function applyLiquifyAt(cx,cy){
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

export function applyLiquify(){toast('Liquify applied');saveHistory();}

export function resetLiquify(){if(!imageLoaded)return;renderAllLayers();toast('Liquify reset');}

export function newPath(){vectorPaths.push({name:'Path '+(vectorPaths.length+1),points:[],closed:false});activePath=vectorPaths.length-1;toast('New path');}

export function deletePath(){if(activePath<0)return;vectorPaths.splice(activePath,1);activePath=Math.max(0,activePath-1);}

export function addPenPoint(x,y,straight){if(activePath<0)newPath();vectorPaths[activePath].points.push({x,y,type:straight?'corner':'smooth',handleIn:{x:x-20,y:y-20},handleOut:{x:x+20,y:y+20}});drawPathOverlay();}

export function closePath(){if(activePath<0)return;vectorPaths[activePath].closed=true;drawPathOverlay();toast('Path closed');}

export function strokePath(){if(activePath<0||!vectorPaths[activePath].points.length)return;const l=layers[activeLayer],pts=vectorPaths[activePath].points;l.ctx.beginPath();l.ctx.strokeStyle=fgColor;l.ctx.lineWidth=2;pts.forEach((p,i)=>{if(i===0)l.ctx.moveTo(p.x,p.y);else l.ctx.bezierCurveTo(pts[i-1].handleOut.x,pts[i-1].handleOut.y,p.handleIn.x,p.handleIn.y,p.x,p.y);});if(vectorPaths[activePath].closed)l.ctx.closePath();l.ctx.stroke();renderAllLayers();saveHistory();toast('Stroked');}

export function fillPath(){if(activePath<0||!vectorPaths[activePath].points.length)return;const l=layers[activeLayer],pts=vectorPaths[activePath].points;l.ctx.beginPath();l.ctx.fillStyle=fgColor;pts.forEach((p,i)=>{if(i===0)l.ctx.moveTo(p.x,p.y);else l.ctx.bezierCurveTo(pts[i-1].handleOut.x,pts[i-1].handleOut.y,p.handleIn.x,p.handleIn.y,p.x,p.y);});l.ctx.closePath();l.ctx.fill();renderAllLayers();saveHistory();toast('Filled');}

export function pathToSelection(){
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

export function drawPathOverlay(){
  if(!pathCtx)return;pathCtx.clearRect(0,0,pathCvs.width,pathCvs.height);
  vectorPaths.forEach((path,pi)=>{const pts=path.points;if(!pts.length)return;
    pathCtx.strokeStyle=pi===activePath?'#5B8DEF':'#888';pathCtx.lineWidth=1.5;pathCtx.beginPath();
    pts.forEach((p,i)=>{if(i===0)pathCtx.moveTo(p.x,p.y);else pathCtx.bezierCurveTo(pts[i-1].handleOut.x,pts[i-1].handleOut.y,p.handleIn.x,p.handleIn.y,p.x,p.y);});
    if(path.closed)pathCtx.closePath();pathCtx.stroke();
    pts.forEach(p=>{pathCtx.fillStyle=pi===activePath?'#5B8DEF':'#aaa';pathCtx.fillRect(p.x-3,p.y-3,6,6);});
  });
}

