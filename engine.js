/* ProLens Studio - engine.js (ES module, split from app.js) */
import './state.js';
export function blendPixel(base,top,mode,opacity){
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

export function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;let mx=Math.max(r,g,b),mn=Math.min(r,g,b),h,s,l=(mx+mn)/2;if(mx===mn){h=s=0;}else{let d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);if(mx===r)h=((g-b)/d+(g<b?6:0))/6;else if(mx===g)h=((b-r)/d+2)/6;else h=((r-g)/d+4)/6;}return[h,s,l];}

export function hslToRgb(h,s,l){let r,g,b;if(s===0){r=g=b=l;}else{const hue2rgb=(p,q,t)=>{if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p;};let q=l<0.5?l*(1+s):l+s-l*s,p=2*l-q;r=hue2rgb(p,q,h+1/3);g=hue2rgb(p,q,h);b=hue2rgb(p,q,h-1/3);}return[Math.round(r*255),Math.round(g*255),Math.round(b*255)];}

export function createLayer(name){const c=document.createElement('canvas');return{name,canvas:c,ctx:c.getContext('2d',{willReadFrequently:true}),visible:true,opacity:1,blendMode:'source-over',locked:false,thumbnail:null,type:'pixel',maskCanvas:null,maskCtx:null,maskEnabled:false,clipToBelow:false,effects:{},adjustData:null};}

export function refreshLayersPanel(){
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

export function toggleLayerVis(i){layers[i].visible=!layers[i].visible;renderAllLayers();refreshLayersPanel();}

export function duplicateLayer(i){const c=createLayer(layers[i].name+' copy');c.canvas.width=canvas.width;c.canvas.height=canvas.height;c.ctx.drawImage(layers[i].canvas,0,0);if(layers[i].maskEnabled){c.maskEnabled=true;c.maskCanvas=document.createElement('canvas');c.maskCanvas.width=canvas.width;c.maskCanvas.height=canvas.height;c.maskCtx=c.maskCanvas.getContext('2d');c.maskCtx.drawImage(layers[i].maskCanvas,0,0);}layers.splice(i+1,0,c);activeLayer=i+1;refreshLayersPanel();renderAllLayers();toast('Duplicated');}

export function duplicateActiveLayer(){duplicateLayer(activeLayer);}

export function deleteLayer(i){if(layers.length<=1)return toast('Cannot delete last');layers.splice(i,1);activeLayer=Math.max(0,activeLayer-1);refreshLayersPanel();renderAllLayers();toast('Deleted');}

export function deleteActiveLayer(){deleteLayer(activeLayer);}

export function createNewLayer(){const l=createLayer('Layer '+(layers.length+1));l.canvas.width=canvas.width;l.canvas.height=canvas.height;layers.push(l);activeLayer=layers.length-1;refreshLayersPanel();toast('New layer');}

export function lockActiveLayer(){layers[activeLayer].locked=!layers[activeLayer].locked;refreshLayersPanel();toast(layers[activeLayer].locked?'Locked':'Unlocked');}

export function reorderLayer(from,to){const l=layers.splice(from,1)[0];layers.splice(to,0,l);activeLayer=to;refreshLayersPanel();renderAllLayers();}

export function updateLayerControls(){if(layers[activeLayer] && $('blendMode') && $('layerOpacity')){$('blendMode').value=layers[activeLayer].blendMode;$('layerOpacity').value=layers[activeLayer].opacity*100;}}

export function mergeDown(){if(activeLayer<=0)return;const below=layers[activeLayer-1],above=layers[activeLayer];below.ctx.globalAlpha=above.opacity;below.ctx.globalCompositeOperation=above.blendMode;below.ctx.drawImage(above.canvas,0,0);below.ctx.globalAlpha=1;below.ctx.globalCompositeOperation='source-over';layers.splice(activeLayer,1);activeLayer--;refreshLayersPanel();renderAllLayers();toast('Merged down');}

export function flattenAll(){const flat=createLayer('Flattened');flat.canvas.width=canvas.width;flat.canvas.height=canvas.height;layers.forEach(l=>{if(!l.visible)return;flat.ctx.globalAlpha=l.opacity;flat.ctx.globalCompositeOperation=l.blendMode;flat.ctx.drawImage(l.canvas,0,0);});flat.ctx.globalAlpha=1;flat.ctx.globalCompositeOperation='source-over';layers=[flat];activeLayer=0;refreshLayersPanel();renderAllLayers();toast('Flattened');}

export function groupLayers(){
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

export function changeBlendActive(){if(layers[activeLayer]){layers[activeLayer].blendMode=$('blendMode').value;renderAllLayers();}}

export function renameActiveLayer(v){if(v&&layers[activeLayer]){layers[activeLayer].name=v;refreshLayersPanel();}}

export function addLayer(){createNewLayer();}

export function saveHistory(desc){if(!originalImage||!layers.length)return;
  // Snapshot the flattened layer stack WITHOUT zoom/pan/rotation so undo
  // restores true image pixels, not the current view transform. The view
  // state (rotate/flip) is stored alongside so undoing reverts it too —
  // otherwise an undone rotation would leak into the next operation.
  const sc=document.createElement('canvas');sc.width=canvas.width;sc.height=canvas.height;
  const sctx=sc.getContext('2d');
  for(let i=0;i<layers.length;i++){const l=layers[i];if(!l.visible)continue;sctx.globalAlpha=l.opacity;sctx.drawImage(l.canvas,0,0);}
  undoHistory=undoHistory.slice(0,historyIndex+1);undoHistory.push({data:sc.toDataURL(),rotation:rotation,flipped:flipped,flippedV:flippedV,width:sc.width,height:sc.height});historyIndex++;if(undoHistory.length>30){undoHistory.shift();historyIndex--;}updateHistoryPanel();}

export function updateHistoryPanel(){const hp=$('historyPanel');if(!hp)return;hp.innerHTML='';undoHistory.forEach((h,i)=>{const d=document.createElement('div');d.textContent='Step '+(i+1)+(i===historyIndex?' (current)':'');d.onclick=()=>{historyIndex=i;loadHistory(h);};hp.appendChild(d);});}

export function undo(){if(historyIndex<=0)return;historyIndex--;loadHistory(undoHistory[historyIndex]);toast('Undo');}

export function redo(){if(historyIndex>=undoHistory.length-1)return;historyIndex++;loadHistory(undoHistory[historyIndex]);toast('Redo');}

export function loadHistory(entry){const data=typeof entry==='string'?entry:entry.data;const img=new Image();img.onload=()=>{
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

export function rotateImage(){rotation=(rotation+90)%360;render();saveHistory();toast('Rotated');}

export function flipImage(){flipped=!flipped;render();saveHistory();toast('Flipped H');}

export function flipImageV(){flippedV=!flippedV;render();saveHistory();toast('Flipped V');}

export function resetImage(){const d={brightness:100,contrast:100,saturation:100,exposure:0,temperature:0,tint:0,vibrance:0,hslHue:0,highlights:0,shadows:0,whites:0,blacks:0,clarity:0,sharpness:0,texture:0,dehaze:0,noiseReduction:0,vignette:0,grain:0,splitHue:0,splitBal:0,chromAbr:0,perspective:0,straighten:0,geometry:0};settings={...d};rotation=0;flipped=false;flippedV=false;['brightness','contrast','saturation','exposure','temperature','tint','vibrance','hslHue','highlights','shadows','whites','blacks','clarity','sharpness','texture','dehaze','noiseReduction','vignette','grain','splitHue','splitBal','chromAbr','perspective','straighten','geometry'].forEach(id=>{const el=$(id);if(el)el.value=settings[id];const v=$('v_'+id);if(v)v.textContent=settings[id];});render();saveHistory();toast('Reset');}

export function renderAllLayers(){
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

export function render(){renderAllLayers();}

export function processAdjustmentLayer(adj,p){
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

export function resetZoom(){zoomLevel=1;panX=0;panY=0;updateZoomText();render();}

export function addLayerMask(){const l=layers[activeLayer];if(l.maskEnabled)return toast('Mask exists');l.maskEnabled=true;l.maskCanvas=document.createElement('canvas');l.maskCanvas.width=canvas.width;l.maskCanvas.height=canvas.height;l.maskCtx=l.maskCanvas.getContext('2d');l.maskCtx.fillStyle='#fff';l.maskCtx.fillRect(0,0,canvas.width,canvas.height);refreshLayersPanel();renderAllLayers();toast('Mask added');}

export function removeLayerMask(){const l=layers[activeLayer];if(!l.maskEnabled)return;l.maskEnabled=false;l.maskCanvas=null;l.maskCtx=null;refreshLayersPanel();renderAllLayers();toast('Mask removed');}

export function addAdjustmentLayer(type){
  const l=createLayer(type+' Adj');l.type='adjustment';l.canvas.width=canvas.width;l.canvas.height=canvas.height;
  if(type==='curves')l.adjustData={type:'curves',points:[{x:0,y:0},{x:255,y:255}],channel:'rgb'};
  else if(type==='levels')l.adjustData={type:'levels',inBlack:0,inWhite:255,midtone:1,outBlack:0,outWhite:255};
  else if(type==='hsl')l.adjustData={type:'hsl',hue:0,saturation:0,luminance:0};
  else if(type==='colorbalance')l.adjustData={type:'colorbalance',cyan:0,magenta:0,yellow:0};
  layers.push(l);activeLayer=layers.length-1;refreshLayersPanel();renderAllLayers();toast(type+' adj layer added');openAdjustmentEditor(l);
}

export function applyAdjustmentEditor(idx){
  const l=layers[idx];if(!l||!l.adjustData)return;
  const adj=l.adjustData;
  if(adj.type==='levels'){adj.inBlack=+($('adj_inB')?.value||0);adj.inWhite=+($('adj_inW')?.value||255);adj.midtone=+($('adj_mid')?.value||1);}
  else if(adj.type==='hsl'){adj.hue=+($('adj_hue')?.value||0);adj.saturation=+($('adj_sat')?.value||0);adj.luminance=+($('adj_lum')?.value||0);}
  else if(adj.type==='colorbalance'){adj.cyan=+($('adj_cyan')?.value||0);adj.magenta=+($('adj_mag')?.value||0);adj.yellow=+($('adj_yel')?.value||0);}
  renderAllLayers();toast('Adjustment updated');
}

export function setAdjCurvePreset(idx,preset){
  const l=layers[idx];if(!l||!l.adjustData||l.adjustData.type!=='curves')return;
  if(preset==='s')l.adjustData.points=[{x:0,y:0},{x:80,y:60},{x:170,y:200},{x:255,y:255}];
  else if(preset==='bright')l.adjustData.points=[{x:0,y:0},{x:128,y:170},{x:255,y:255}];
  else if(preset==='dark')l.adjustData.points=[{x:0,y:0},{x:128,y:85},{x:255,y:255}];
  else l.adjustData.points=[{x:0,y:0},{x:255,y:255}];
  renderAllLayers();toast('Curve preset: '+preset);closeModal();
}

export function buildCurveLUT(pts){const lut=new Uint8Array(256);pts.sort((a,b)=>a.x-b.x);for(let x=0;x<256;x++){let y=0;for(let i=0;i<pts.length-1;i++){if(x>=pts[i].x&&x<=pts[i+1].x){const t=(x-pts[i].x)/(pts[i+1].x-pts[i].x||1);y=pts[i].y+t*(pts[i+1].y-pts[i].y);break;}}if(x<pts[0].x)y=pts[0].y;if(x>pts[pts.length-1].x)y=pts[pts.length-1].y;lut[x]=Math.max(0,Math.min(255,Math.round(y)));}return lut;}

export function resetCurve(){curvePoints=[{x:0,y:0},{x:255,y:255}];drawCurve();}

export function applyCurve(){
  if(!imageLoaded)return toast('Load an image first');
  const lut=buildCurveLUT(curvePoints);const ch=$('curveChannel')?.value||'rgb';
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  for(let i=0;i<p.length;i+=4){if(ch==='rgb'||ch==='red')p[i]=lut[p[i]];if(ch==='rgb'||ch==='green')p[i+1]=lut[p[i+1]];if(ch==='rgb'||ch==='blue')p[i+2]=lut[p[i+2]];}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Curve applied');
}

export function applyPreset(name){
  if(!imageLoaded)return toast('Load an image first');
  const presets={cinematic:{brightness:105,contrast:115,saturation:85,temperature:8,tint:-5,vignette:30},kodak:{brightness:108,contrast:110,saturation:120,temperature:15,vignette:15,grain:3},ccd:{brightness:105,contrast:105,saturation:110,temperature:-10,vignette:20,grain:5},clean:{brightness:100,contrast:105,saturation:100,temperature:0,vignette:0,grain:0}};
  const p=presets[name];if(!p)return;
  Object.keys(p).forEach(k=>{settings[k]=p[k];const el=$(k);if(el)el.value=p[k];const v=$('v_'+k);if(v)v.textContent=p[k];});
  renderAllLayers();saveHistory();toast('Preset: '+name);
}

export function savePreset(){const name=prompt('Preset name:');if(!name)return;localStorage.setItem('prolens_preset_'+name,JSON.stringify(settings));toast('Preset saved');}

export function loadPreset(){const name=prompt('Preset name:');if(!name)return;const s=localStorage.getItem('prolens_preset_'+name);if(!s)return toast('Not found');Object.assign(settings,JSON.parse(s));renderAllLayers();toast('Preset loaded');}

export function applyLayerStyles(){
  const l=layers[activeLayer];if(!l)return;
  l.effects={dropShadow:$('fxShadow')?.checked||false,outerGlow:$('fxGlow')?.checked||false,stroke:$('fxStroke')?.checked||false,shadowBlur:+($('fxSB')?.value||8),strokeWidth:+($('fxSW')?.value||2),glowSize:+($('fxGS')?.value||10)};
  renderLayerEffects(l);closeModal();renderAllLayers();saveHistory();toast('Layer styles applied');
}

export function renderLayerEffects(l){
  if(!l.effects)return;
  const fx=l.effects;
  if(fx.dropShadow){l.ctx.save();l.ctx.shadowColor='rgba(0,0,0,0.5)';l.ctx.shadowBlur=fx.shadowBlur||8;l.ctx.shadowOffsetX=4;l.ctx.shadowOffsetY=4;l.ctx.drawImage(l.canvas,0,0);l.ctx.restore();}
  if(fx.outerGlow){l.ctx.save();l.ctx.shadowColor='rgba(91,141,239,0.4)';l.ctx.shadowBlur=fx.glowSize||10;l.ctx.drawImage(l.canvas,0,0);l.ctx.restore();}
  if(fx.stroke){l.ctx.save();l.ctx.strokeStyle=fgColor;l.ctx.lineWidth=fx.strokeWidth||2;l.ctx.strokeRect(1,1,l.canvas.width-2,l.canvas.height-2);l.ctx.restore();}
}

export function saveSnapshot(){
  if(!imageLoaded)return toast('No image');
  const data=canvas.toDataURL();
  snapshots.push({data,name:'Snapshot '+(snapshots.length+1),time:new Date().toLocaleTimeString()});
  updateSnapshotList();toast('Snapshot saved');
}

export function restoreSnapshot(idx){
  if(!snapshots[idx])return;
  const img=new Image();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);layers[activeLayer].ctx.clearRect(0,0,layers[activeLayer].canvas.width,layers[activeLayer].canvas.height);layers[activeLayer].ctx.drawImage(img,0,0,layers[activeLayer].canvas.width,layers[activeLayer].canvas.height);renderAllLayers();saveHistory();toast('Snapshot restored');};img.src=snapshots[idx].data;
}

export function updateSnapshotList(){
  const el=$('historySnapshotsList');if(!el)return;
  if(snapshots.length===0){el.innerHTML='No snapshots';return;}
  el.innerHTML='';snapshots.forEach((s,i)=>{const d=document.createElement('div');d.className='gallery-item';d.textContent=s.name+' ('+s.time+')';d.onclick=()=>restoreSnapshot(i);el.appendChild(d);});
}

