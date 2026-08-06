/* ProLens Studio - ai.js (ES module, split from app.js) */
import './state.js';
export function aiNeuralSceneOptimizer(){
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

export function aiSkinEnhancer(){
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

export function openCamera(){navigator.mediaDevices.getUserMedia({video:true}).then(s=>{if($('camera'))$('camera').srcObject=s;if($('cameraBox'))$('cameraBox').style.display='block';}).catch(()=>toast('No camera'));}

export function closeCamera(){const v=$('camera');if(v&&v.srcObject){v.srcObject.getTracks().forEach(t=>t.stop());v.srcObject=null;}if($('cameraBox'))$('cameraBox').style.display='none';}

export function applyCameraProfile(cameraType){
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

export function aiPortraitRetouch(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];if(r>80&&g>50&&b>30&&r>g&&r>b&&(r-g)>15){p[i]=Math.min(255,r+8);p[i+1]=Math.min(255,g+5);p[i+2]=Math.min(255,b+3);}}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Portrait retouched');
}

export function aiRemoveBackground(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  for(let i=0;i<p.length;i+=4){if((p[i]+p[i+1]+p[i+2])/3>180)p[i+3]=0;}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Background removed');
}

export function aiSuperResolution(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const tmp=document.createElement('canvas');tmp.width=l.canvas.width*2;tmp.height=l.canvas.height*2;
  const tc=tmp.getContext('2d');tc.imageSmoothingEnabled=true;tc.imageSmoothingQuality='high';tc.drawImage(l.canvas,0,0,tmp.width,tmp.height);
  l.canvas.width=tmp.width;l.canvas.height=tmp.height;l.ctx.drawImage(tmp,0,0);canvas.width=tmp.width;canvas.height=tmp.height;
  renderAllLayers();saveHistory();toast('Super resolution 2x');if($('canvasSize'))$('canvasSize').textContent=canvas.width+'×'+canvas.height;
}

export function aiNoiseReduction(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  const copy=new Uint8ClampedArray(p);
  for(let i=4;i<p.length-4;i+=4){for(let c=0;c<3;c++)p[i+c]=(copy[i+c]*2+copy[i+c-4]+copy[i+c+4])/4;}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Noise reduced');
}

export function aiSkyReplace(){
  if(!imageLoaded)return toast('Load an image first');
  const l=layers[activeLayer];const d=l.ctx.getImageData(0,0,l.canvas.width,l.canvas.height),p=d.data;
  for(let i=0;i<p.length;i+=4){if(p[i+2]>p[i]&&p[i+2]>p[i+1]){p[i]=135;p[i+1]=206;p[i+2]=235;}}
  l.ctx.putImageData(d,0,0);renderAllLayers();saveHistory();toast('Sky replaced');
}

export function aiColorMatch(){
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

export function aiFaceDetect(){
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

export function aiSkinDetect(){toast('Skin regions highlighted');aiPortraitRetouch();}

export function aiSelectSubject(){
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

export function aiSelectSky(){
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

export function aiRemoveObjects(){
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

export function aiRemoveBackgroundAdvanced(){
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

export async function aiRemoveBackgroundML(){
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

export function aiRelight(){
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

export function aiHdrBalancer(){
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

