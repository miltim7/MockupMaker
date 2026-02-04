// src/utils/canvasEngine.js

export const loadImg = (src) => new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => { console.warn("Load error:", src); resolve(null); };
    img.src = typeof src === 'string' ? src : URL.createObjectURL(src);
});
  
export const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
};
  
export const getContrastColor = (hex) => {
    const rgb = hexToRgb(hex);
    const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
    return brightness > 128 ? '#1a1a1a' : '#ffffff';
};

export const extractColor = (img) => {
    if (!img) return { r:0, g:0, b:0 };
    const cvs = document.createElement('canvas'); cvs.width=50; cvs.height=50;
    const ctx = cvs.getContext('2d'); ctx.drawImage(img,0,0,50,50);
    const d = ctx.getImageData(0,0,50,50).data;
    let r=0,g=0,b=0,c=0;
    for(let i=0; i<d.length; i+=4){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; c++; }
    r=Math.floor(r/c); g=Math.floor(g/c); b=Math.floor(b/c);
    return { r,g,b };
};

const addNoise = (ctx, w, h, amount) => {
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; 
    ctx.fillStyle = `rgba(255,255,255,${amount})`;
    for(let i=0; i<20000; i++) { 
        ctx.fillRect(Math.random()*w, Math.random()*h, 2, 2); 
    }
    ctx.restore();
};
  
const drawBg = (ctx, W, H, theme) => {
    const { r, g, b } = theme.color;
    const brightness = (r*0.299 + g*0.587 + b*0.114);
    const isDark = brightness < 128;
    const base = isDark ? '#080808' : '#f8fafc';
    
    ctx.fillStyle = base; ctx.fillRect(0,0,W,H);
    
    const grad = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, W);
    grad.addColorStop(0, `rgba(${r},${g},${b}, ${isDark?0.2:0.1})`);
    grad.addColorStop(1, `rgba(${r},${g},${b}, 0)`);
    
    ctx.fillStyle = grad; ctx.fillRect(0,0,W,H);
    addNoise(ctx, W, H, 0.04);
};

const drawText = (ctx, W, H, text, mode, textColor) => {
    if(!text) return;
    ctx.fillStyle = textColor;
    ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 4; ctx.shadowOffsetY=1;
  
    if (mode === 'split') {
        const fontSize = 70; 
        ctx.font = `bold ${fontSize}px 'Outfit', sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const x = W / 4;
        const y = (H * 0.1) / 2;
        ctx.fillText(text, x, y);
    } else {
        const fontSize = 60; 
        ctx.font = `bold ${fontSize}px 'Outfit', sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        const paddingBottom = 80;
        ctx.fillText(text, W / 2, H - paddingBottom);
    }
    ctx.shadowColor = 'transparent';
};

const drawRefl = (ctx, x, y, w, h, img) => {
    if(!img) return;
    ctx.save(); ctx.translate(x,y); ctx.scale(1,-1);
    ctx.globalAlpha=0.12; ctx.filter='blur(25px)';
    ctx.drawImage(img,-w/2,-h/2,w,h);
    ctx.globalCompositeOperation='destination-out';
    const m=ctx.createLinearGradient(0,-h/2,0,h/2);
    m.addColorStop(0,'#000'); m.addColorStop(0.5,'rgba(0,0,0,0.1)'); m.addColorStop(1,'transparent');
    ctx.fillStyle=m; ctx.fillRect(-w/2,-h/2,w,h);
    ctx.restore();
};

const drawDev = (ctx, x, y, w, h, img, type, theme) => {
    if(!img) return;
    const rRad=type==='mobile'?65:type==='tablet'?45:30;
    const bz=type==='desktop'?55:type==='tablet'?35:22;
    const dx=x-w/2, dy=y-h/2;
  
    ctx.save(); 
    ctx.shadowColor='rgba(0,0,0,0.8)'; ctx.shadowBlur=120; ctx.shadowOffsetY=80;
    ctx.fillStyle='#000'; ctx.beginPath(); ctx.roundRect(dx+50, dy+50, w-100, h-100, rRad); ctx.fill(); 
    ctx.restore();
  
    if(type==='desktop'){
        const sW=480, sH=300, sY=dy+h;
        const g=ctx.createLinearGradient(dx,dy,dx+w,dy);
        g.addColorStop(0.2,'#4a4a4e'); g.addColorStop(0.8,'#4a4a4e');
        ctx.fillStyle=g; ctx.beginPath(); 
        ctx.moveTo(x-120, dy+h/2); ctx.lineTo(x+120,dy+h/2); 
        ctx.lineTo(x+sW/2,sY); ctx.lineTo(x-sW/2,sY); ctx.fill();
        ctx.beginPath(); ctx.roundRect(x-sW/2-30, sY-25, sW+60, 50, 12); ctx.fill();
    }
  
    const bg=ctx.createLinearGradient(dx,dy,dx+w,dy+h);
    const {r,g,b}=theme.color; 
    bg.addColorStop(0,`rgb(${Math.min(255,r+60)},${g+60},${b+60})`); 
    bg.addColorStop(1,'#1a1a1c'); 
    
    ctx.fillStyle=bg; ctx.beginPath(); ctx.roundRect(dx,dy,w,h,rRad); ctx.fill();
  
    ctx.save(); const rim=ctx.createLinearGradient(dx,dy,dx+w,dy+h);
    rim.addColorStop(0,'rgba(255,255,255,0.7)'); rim.addColorStop(1,'rgba(0,0,0,0.5)');
    ctx.lineWidth=3; ctx.strokeStyle=rim; ctx.stroke(); ctx.restore();
  
    const sX=dx+bz, sY=dy+bz, sW=w-bz*2, sH=type==='desktop'?h-bz-120:h-bz*2;
    ctx.fillStyle='#050505'; ctx.beginPath(); ctx.roundRect(sX,sY,sW,sH,Math.max(rRad-5,0)); ctx.fill();
  
    ctx.save(); ctx.beginPath(); ctx.roundRect(sX,sY,sW,sH,Math.max(rRad-5,0)); ctx.clip();
    const sc=Math.max(sW/img.width, sH/img.height);
    const dW=img.width*sc, dH=img.height*sc;
    ctx.drawImage(img, sX+(sW-dW)/2, sY, dW, dH);
    
    ctx.shadowColor='black'; ctx.shadowBlur=40; ctx.shadowInset=true; 
    ctx.lineWidth=20; ctx.strokeStyle='rgba(0,0,0,0.6)'; ctx.stroke();
    ctx.restore();
  
    if(type==='mobile'){ 
        ctx.fillStyle='#000'; ctx.beginPath(); ctx.roundRect(x-70, dy+30, 140, 40, 20); ctx.fill(); 
    }
};

const drawBrowserFrame = (ctx, x, y, w, h, r, img, theme, scrollY = 0, hasHeader = true) => {
    if(!img) return; 
  
    const hh = 70; 
    
    ctx.fillStyle = '#1e1e1e';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
    
    let contentY = y; let contentH = h;
  
    if (hasHeader) {
        ctx.fillStyle = '#2d2d2d';
        ctx.beginPath(); ctx.roundRect(x, y, w, hh, [r, r, 0, 0]); ctx.fill();
        ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => {
          ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 40 + i * 35, y + hh/2, 9, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#3f3f46'; ctx.fillRect(x, y+hh, w, 1);
        contentY = y + hh;
        contentH = h - hh;
    }
  
    ctx.save();
    ctx.beginPath(); 
    if (hasHeader) ctx.roundRect(x, contentY, w, contentH, [0, 0, r, r]);
    else ctx.roundRect(x, contentY, w, contentH, r);
    ctx.clip();
    
    const scale = w / img.width; 
    const drawH = img.height * scale; 
    const offsetY = -scrollY * scale; 
    
    ctx.fillStyle = '#fff'; ctx.fillRect(x, contentY, w, contentH);
    ctx.drawImage(img, x, contentY + offsetY, w, drawH);
    ctx.restore();
  
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.1)'; 
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
};

export const renderTrio = (cvs, iD, iT, iM, rgb, text, txtColor, format) => {
    const ctx = cvs.getContext('2d');
    const W=3840, H=2160; cvs.width=W; cvs.height=H;
    const theme = { color: rgb };

    drawBg(ctx, W, H, theme);
    const C = { x: W/2, y: H*0.42 }; const offX = 1150, offY = 550;
    
    drawRefl(ctx, C.x, C.y+1250/2+20, 2000, 1250, iD);
    drawRefl(ctx, C.x-offX, C.y+offY+1040/2, 780, 1040, iT);
    drawRefl(ctx, C.x+offX, C.y+offY+812/2+50, 400, 812, iM);
    drawDev(ctx, C.x, C.y, 2000, 1250, iD, 'desktop', theme);
    drawDev(ctx, C.x-offX, C.y+offY, 780, 1040, iT, 'tablet', theme);
    drawDev(ctx, C.x+offX, C.y+offY+50, 400, 812, iM, 'mobile', theme);
    drawText(ctx, W, H, text, 'trio', txtColor);
    
    const type = format === 'png' ? 'image/png' : 'image/jpeg';
    const quality = format === 'png' ? 1.0 : 0.8;
    return cvs.toDataURL(type, quality);
};

export const renderLayers = (cvs, iD, iT, iM, rgb, text, txtColor, format) => {
    const ctx = cvs.getContext('2d');
    const W=3840, H=2160; cvs.width=W; cvs.height=H;
    const theme = { color: rgb };

    drawBg(ctx, W, H, theme);
    const dW = 1500; const dH = 1700; const tW = 900;  const tH = 1200; const mW = 500;  const mH = 1000;
    const gap = 100; const totalW = dW + tW + mW + (gap * 2); const startX = (W - totalW) / 2;
    const dX = startX; const tX = startX + dW + gap; const mX = startX + dW + gap + tW + gap;
    const dY = (H - dH) / 2; const tY = (H - tH) / 2 + 100; const mY = (H - mH) / 2 + 200;
    
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 60;
    drawBrowserFrame(ctx, dX, dY, dW, dH, 40, iD, theme, 0, true);
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 60;
    drawBrowserFrame(ctx, tX, tY, tW, tH, 40, iT, theme, 0, true);
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 60;
    drawBrowserFrame(ctx, mX, mY, mW, mH, 40, iM, theme, 0, true);
    drawText(ctx, W, H, text, 'layers', txtColor);
    
    const type = format === 'png' ? 'image/png' : 'image/jpeg';
    const quality = format === 'png' ? 1.0 : 0.8; 
    return cvs.toDataURL(type, quality);
};

export const renderSplit = (cvs, img, rgb, text, txtColor, format) => {
    const ctx = cvs.getContext('2d');
    const W=3840, H=2160; cvs.width=W; cvs.height=H;
    const theme = { color: rgb };

    drawBg(ctx, W, H, theme); 
    const colW = W / 2; const cardW = 1080; const gap = 250; 
    const hRight = H; const yRight = 0;
    const hLeft = H * 0.9; const yLeft = H * 0.1;
    const ratioR = hRight / cardW; const pixelsR = img.width * ratioR;
    let scrollY_Top = 0; let scrollY_Bottom = img.height * 0.45;
    if (img.height < pixelsR * 1.1) { scrollY_Bottom = 0; } 
    else if (scrollY_Bottom + pixelsR > img.height) { scrollY_Bottom = img.height - pixelsR; }
    const xLeft = colW - cardW - (gap/2); const xRight = colW + (gap/2);
    
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 60;
    drawBrowserFrame(ctx, xLeft, yLeft, cardW, hLeft, 32, img, theme, scrollY_Top, true);
    drawBrowserFrame(ctx, xRight, yRight, cardW, hRight, 32, img, theme, scrollY_Bottom, false);
    drawText(ctx, W, H, text, 'split', txtColor);
    
    const type = format === 'png' ? 'image/png' : 'image/jpeg';
    const quality = format === 'png' ? 1.0 : 0.8; 
    return cvs.toDataURL(type, quality);
};