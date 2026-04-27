import { Slide } from '../types';

export interface PresentationSettings {
  logoUrl?: string;
}

export function generateHTML(slides: Slide[], settings?: PresentationSettings): string {
  // Extract unique fonts used in the presentation

  const fonts = new Set<string>(['Inter', 'Playfair Display']); // keep defaults
  slides.forEach(s => {
    if (s.typography?.headingFont) fonts.add(s.typography.headingFont);
    if (s.typography?.bodyFont) fonts.add(s.typography.bodyFont);
  });
  const fontFamilies = Array.from(fonts).map(f => `family=${f.replace(/ /g, '+')}:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400`).join('&');
  const googleFontsUrl = `https://fonts.googleapis.com/css2?${fontFamilies}&display=swap`;

  const slidesHTML = slides.map(slide => {
    let innerHTML = '';
    
    const imagesArray = (slide.images || []).filter(img => img.trim().length > 0).map(img => transformImageUrl(img));
    const imageHoverClass = slide.imageHoverEffect ? `hover-${slide.imageHoverEffect}` : '';
    const hoverEffectAttrs = imageHoverClass ? ` class="${imageHoverClass}"` : '';

    let imagesHTML = '';
    if (imagesArray.length === 1) {
      imagesHTML = `<img src="${imagesArray[0]}" alt="${escapeHtml(slide.title)}" class="full-img ${imageHoverClass}" />`;
    } else if (imagesArray.length > 1) {
      const layoutClass = slide.imageLayout || 'grid';
      if (layoutClass === 'featured' && imagesArray.length > 1) {
         imagesHTML = `<div class="image-layout-featured">
           <div class="featured-img-wrap"><img src="${imagesArray[0]}" alt="..." class="${imageHoverClass}" /></div>
           <div class="featured-others">
             ${imagesArray.slice(1).map(img => `<div class="grid-img-wrap"><img src="${img}" alt="..." class="${imageHoverClass}" /></div>`).join('')}
           </div>
         </div>`;
      } else if (layoutClass === 'carousel') {
         // simplified carousel view side by side
         imagesHTML = `<div class="image-layout-carousel">` + 
          imagesArray.map(img => `<div class="grid-img-wrap"><img src="${img}" alt="..." class="${imageHoverClass}" /></div>`).join('') + 
          `</div>`;
      } else if (layoutClass === 'collage') {
         imagesHTML = `<div class="image-layout-collage collage-count-${Math.min(imagesArray.length, 5)}">` + 
          imagesArray.map(img => `<div class="grid-img-wrap"><img src="${img}" alt="..." class="${imageHoverClass}" /></div>`).join('') + 
          `</div>`;
      } else if (layoutClass === 'masonry') {
         imagesHTML = `<div class="image-layout-masonry">` + 
          imagesArray.map(img => `<div class="grid-img-wrap"><img src="${img}" alt="..." class="${imageHoverClass}" /></div>`).join('') + 
          `</div>`;
      } else {
         imagesHTML = `<div class="image-grid grid-cols-${Math.min(imagesArray.length, 3)}">` + 
          imagesArray.map(img => `<div class="grid-img-wrap"><img src="${img}" alt="..." class="${imageHoverClass}" /></div>`).join('') + 
          `</div>`;
      }
    }

    const titleAlignAttr = slide.titleAlign ? ` style="text-align: ${slide.titleAlign}"` : '';
    const contentAlignAttr = slide.contentAlign ? ` style="text-align: ${slide.contentAlign}"` : '';

    if (slide.layout === 'layout-title') {
      innerHTML = `
        <h1 class="stagger-1"${titleAlignAttr}>${escapeHtml(slide.title)}</h1>
        ${slide.subtitle ? `<p class="stagger-2"${titleAlignAttr}>${escapeHtml(slide.subtitle)}</p>` : ''}
      `;
    } else if (slide.layout === 'layout-content') {
      innerHTML = `
        <h2 class="stagger-1"${titleAlignAttr}>${escapeHtml(slide.title)}</h2>
        <div class="body-text stagger-2 scrollable-content"${contentAlignAttr}>${escapeHtml(slide.content).replace(/\n/g, '<br/>')}</div>
      `;
    } else if (slide.layout === 'layout-split') {
      innerHTML = `
        <div class="layout-split-left">
          <h2 class="stagger-1"${titleAlignAttr}>${escapeHtml(slide.title)}</h2>
          <div class="body-text stagger-2 scrollable-content"${contentAlignAttr}>${escapeHtml(slide.content).replace(/\n/g, '<br/>')}</div>
        </div>
        <div class="layout-split-right stagger-3">
          ${imagesHTML}
        </div>
      `;
    } else if (slide.layout === 'layout-image') {
      innerHTML = `
        <div class="layout-bg-images">
          ${imagesHTML}
        </div>
        <div class="overlay stagger-1"${titleAlignAttr}>
          <h2${titleAlignAttr}>${escapeHtml(slide.title)}</h2>
          ${slide.subtitle ? `<p class="stagger-2"${titleAlignAttr}>${escapeHtml(slide.subtitle)}</p>` : ''}
        </div>
      `;
    } else if (slide.layout === 'layout-gallery') {
       innerHTML = `
        ${slide.title ? `<div class="gallery-title stagger-1"${titleAlignAttr}><h2${titleAlignAttr}>${escapeHtml(slide.title)}</h2>${slide.subtitle ? `<p${titleAlignAttr}>${escapeHtml(slide.subtitle)}</p>` : ''}</div>` : ''}
        <div class="gallery-content stagger-2 flex-1 w-full flex align-center justify-center pt-8">
           ${imagesHTML}
        </div>
      `;
    }

    const customStyle = slide.theme === 'theme-custom' && slide.customColors 
      ? `background: ${slide.customColors.background}; color: ${slide.customColors.text};` 
      : '';
      
    const fontVars = `--heading-font: '${slide.typography?.headingFont || 'Playfair Display'}', serif; --body-font: '${slide.typography?.bodyFont || 'Inter'}', sans-serif;`;
    const hasLogoClass = settings?.logoUrl ? 'has-logo' : '';

    return `
      <div class="slide ${slide.theme} ${slide.layout} ${hasLogoClass}" data-transition="${slide.transition}" style="${customStyle} ${fontVars}">
        ${innerHTML}
      </div>
    `;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Presentation</title>
  <link href="${googleFontsUrl}" rel="stylesheet">
  <style>
    /* Reset & Base */
    body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #000; color: #fff; }
    
    /* Container maintaining aspect ratio */
    .deck { position: relative; width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; background: #111; }
    .slide-container { 
        position: relative; 
        width: 100%; 
        height: 100%; 
        background: #fff; 
        color: #333; 
        overflow: hidden; 
        container-type: size;
    }
    
    .slide { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: none; padding: 8cqh 8cqw; box-sizing: border-box; flex-direction: column; font-family: var(--body-font); }
    .slide.active { display: flex; }
    
    /* Reveal Animations */
    /* Dasar */
    .slide[data-transition="none"].active, .slide[data-transition="cut"].active { opacity: 1; }
    .slide[data-transition="fade"].active { animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="push"].active { animation: pushIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="wipe"].active { animation: wipeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="split"].active { animation: splitIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="reveal"].active { animation: revealIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="random-bars"].active { animation: randomBarsIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="shape"].active { animation: shapeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    /* Menarik */
    .slide[data-transition="cover"].active { animation: coverIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; z-index: 10; }
    .slide[data-transition="uncover"].active { animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; z-index: 1; }
    .slide[data-transition="flash"].active { animation: flashIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="fly-through"].active { animation: flyThroughIn 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="warp"].active { animation: warpIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="gallery"].active { animation: galleryIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; perspective: 1000px; transform-style: preserve-3d; }
    .slide[data-transition="cube"].active { animation: cubeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; perspective: 1000px; transform-origin: 100% 50%; transform-style: preserve-3d; }
    .slide[data-transition="flip"].active { animation: flipInX 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; perspective: 1000px; transform-style: preserve-3d; }
    .slide[data-transition="fall-over"].active { animation: fallOverIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; transform-origin: bottom center; }
    .slide[data-transition="switch"].active { animation: switchIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="orbit"].active { animation: orbitIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; transform-origin: 200% 50%; }
    .slide[data-transition="doors"].active { animation: doorsIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="window"].active { animation: windowIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="ferris-wheel"].active { animation: ferrisWheelIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; transform-origin: 50% 200%; }
    .slide[data-transition="rotate"].active { animation: rotateIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="conveyor"].active { animation: conveyorIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="pan"].active { animation: panIn 1.5s ease-out forwards; }
    .slide[data-transition="glitter"].active { animation: glitterIn 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="vortex"].active { animation: vortexIn 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="shred"].active { animation: shredIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="honeycomb"].active { animation: honeycombIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="ripple"].active { animation: rippleIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    /* Dinamis */
    .slide[data-transition="morph"].active { animation: morphIn 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="fade-dynamic"].active { animation: fadeDynamicIn 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .slide[data-transition="pan-dynamic"].active { animation: panDynamicIn 2s ease-out forwards; }

    /* Keyframes */
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes pushIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
    @keyframes wipeIn { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
    @keyframes splitIn { from { clip-path: polygon(50% 0, 50% 0, 50% 100%, 50% 100%); } to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); } }
    @keyframes revealIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
    @keyframes randomBarsIn { from { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); } to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); } }
    @keyframes shapeIn { from { clip-path: circle(0% at 50% 50%); } to { clip-path: circle(150% at 50% 50%); } }
    @keyframes coverIn { from { transform: translateX(100%); box-shadow: -20px 0 50px rgba(0,0,0,0.5); } to { transform: translateX(0); box-shadow: 0 0 0 rgba(0,0,0,0); } }
    @keyframes flashIn { 0% { opacity: 0; filter: brightness(3) contrast(2); } 30% { opacity: 1; filter: brightness(4) contrast(1.5); } 100% { opacity: 1; filter: brightness(1) contrast(1); } }
    @keyframes flyThroughIn { from { opacity: 0; transform: scale(3); } to { opacity: 1; transform: scale(1); } }
    @keyframes warpIn { from { opacity: 0; transform: scale(0.5) skewX(20deg); filter: blur(20px); } to { opacity: 1; transform: scale(1) skewX(0); filter: blur(0); } }
    @keyframes galleryIn { from { opacity: 0; transform: translateX(100%) rotateY(-45deg) scale(0.8); } to { opacity: 1; transform: translateX(0) rotateY(0) scale(1); } }
    @keyframes cubeIn { from { opacity: 0; transform: rotateY(90deg) translateZ(50vw); } to { opacity: 1; transform: rotateY(0) translateZ(0); } }
    @keyframes flipInX { from { opacity: 0; transform: rotateX(-90deg); } to { opacity: 1; transform: rotateX(0); } }
    @keyframes fallOverIn { from { opacity: 0; transform: rotateX(90deg); } to { opacity: 1; transform: rotateX(0); } }
    @keyframes switchIn { from { opacity: 0; transform: translateX(50%) scale(0.8); } to { opacity: 1; transform: translateX(0) scale(1); } }
    @keyframes orbitIn { from { opacity: 0; transform: rotate(90deg) scale(0.5); } to { opacity: 1; transform: rotate(0) scale(1); } }
    @keyframes doorsIn { from { clip-path: inset(0 50% 0 50%); } to { clip-path: inset(0 0 0 0); } }
    @keyframes windowIn { from { clip-path: inset(50% 50% 50% 50%); opacity: 0; } to { clip-path: inset(0 0 0 0); opacity: 1; } }
    @keyframes ferrisWheelIn { from { opacity: 0; transform: rotate(-45deg) translateY(-50%); } to { opacity: 1; transform: rotate(0) translateY(0); } }
    @keyframes rotateIn { from { opacity: 0; transform: rotate(-180deg) scale(0.2); } to { opacity: 1; transform: rotate(0) scale(1); } }
    @keyframes conveyorIn { from { opacity: 0; transform: translateX(100%) scale(0.8); } to { opacity: 1; transform: translateX(0) scale(1); } }
    @keyframes panIn { from { opacity: 0; transform: translateX(10%); } to { opacity: 1; transform: translateX(0); } }
    @keyframes glitterIn { 0% { opacity: 0; filter: hue-rotate(90deg) blur(10px) brightness(1.5); } 100% { opacity: 1; filter: hue-rotate(0deg) blur(0) brightness(1); } }
    @keyframes vortexIn { from { opacity: 0; transform: scale(0.1) rotate(720deg); filter: blur(20px); } to { opacity: 1; transform: scale(1) rotate(0); filter: blur(0); } }
    @keyframes shredIn { from { clip-path: polygon(0 0, 10% 0, 10% 100%, 0 100%, 20% 0, 30% 0, 30% 100%, 20% 100%); opacity: 0; } to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); opacity: 1; } }
    @keyframes honeycombIn { from { clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%); opacity: 0; transform: scale(0.8); } to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); opacity: 1; transform: scale(1); } }
    @keyframes rippleIn { from { clip-path: circle(0% at 50% 50%); filter: contrast(1.5) blur(5px); opacity: 0; } to { clip-path: circle(150% at 50% 50%); filter: contrast(1) blur(0); opacity: 1; } }
    
    @keyframes morphIn { from { opacity: 0; filter: contrast(1.5) blur(10px); transform: scale(0.98); } to { opacity: 1; filter: contrast(1) blur(0); transform: scale(1); } }
    @keyframes fadeDynamicIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes panDynamicIn { from { transform: translateX(5%) scale(1.02); opacity: 0; } to { transform: translateX(0) scale(1); opacity: 1; } }
    
    /* Themes */
    .theme-light { background: #FDFCFB; color: #1A1A1A; }
    .theme-dark { background: #0F0F0F; color: #E0E0E0; }
    .theme-gradient { background: linear-gradient(135deg, #121212, #2A2A2A); color: #E0E0E0; }
    
    /* Base Typography */
    h1, h2, h3, h4, h5, h6 { font-family: var(--heading-font); }
    
    /* Image Layouts & Grid */
    .image-grid { display: grid; gap: 2cqw; width: 100%; height: 100%; flex: 1; grid-auto-rows: minmax(0, 1fr); align-items: stretch; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .grid-img-wrap { width: 100%; height: 100%; overflow: hidden; border-radius: 1cqw; box-shadow: 0 2cqh 4cqh rgba(0,0,0,0.1); position: relative; }
    .grid-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; transition: all 0.5s ease-out; }
    .full-img { width: 100%; height: 100%; object-fit: cover; border-radius: 1cqw; display: block; box-shadow: 0 4cqh 8cqh rgba(0,0,0,0.2); transition: all 0.5s ease-out; }
    
    .image-layout-featured { display: grid; grid-template-columns: 2fr 1fr; gap: 2cqw; width: 100%; height: 100%; flex: 1; align-items: stretch; }
    .image-layout-featured .featured-img-wrap { width: 100%; height: 100%; overflow: hidden; border-radius: 1cqw; box-shadow: 0 2cqh 4cqh rgba(0,0,0,0.1); position: relative; }
    .image-layout-featured .featured-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; transition: all 0.5s ease-out; }
    .image-layout-featured .featured-others { display: grid; grid-template-rows: repeat(auto-fit, minmax(0, 1fr)); gap: 2cqw; height: 100%; }
    
    .image-layout-carousel { display: flex; overflow-x: auto; overflow-y: hidden; gap: 2cqw; width: 100%; height: 100%; flex: 1; scroll-snap-type: x mandatory; padding-bottom: 1cqh; }
    .image-layout-carousel .grid-img-wrap { flex: 0 0 80%; scroll-snap-align: center; }
    
    .image-layout-collage { display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 1cqw; width: 100%; height: 100%; flex: 1; }
    .collage-count-2 .grid-img-wrap:nth-child(1) { grid-column: 1 / 3; grid-row: 1 / 5; }
    .collage-count-2 .grid-img-wrap:nth-child(2) { grid-column: 3 / 5; grid-row: 1 / 5; }
    .collage-count-3 .grid-img-wrap:nth-child(1) { grid-column: 1 / 4; grid-row: 1 / 5; }
    .collage-count-3 .grid-img-wrap:nth-child(2) { grid-column: 4 / 5; grid-row: 1 / 3; }
    .collage-count-3 .grid-img-wrap:nth-child(3) { grid-column: 4 / 5; grid-row: 3 / 5; }
    .collage-count-4 .grid-img-wrap:nth-child(1) { grid-column: 1 / 3; grid-row: 1 / 3; }
    .collage-count-4 .grid-img-wrap:nth-child(2) { grid-column: 3 / 5; grid-row: 1 / 4; }
    .collage-count-4 .grid-img-wrap:nth-child(3) { grid-column: 1 / 3; grid-row: 3 / 5; }
    .collage-count-4 .grid-img-wrap:nth-child(4) { grid-column: 3 / 5; grid-row: 4 / 5; }
    .collage-count-5 .grid-img-wrap:nth-child(1) { grid-column: 1 / 3; grid-row: 1 / 3; }
    .collage-count-5 .grid-img-wrap:nth-child(2) { grid-column: 3 / 4; grid-row: 1 / 3; }
    .collage-count-5 .grid-img-wrap:nth-child(3) { grid-column: 4 / 5; grid-row: 1 / 3; }
    .collage-count-5 .grid-img-wrap:nth-child(4) { grid-column: 1 / 3; grid-row: 3 / 5; }
    .collage-count-5 .grid-img-wrap:nth-child(5) { grid-column: 3 / 5; grid-row: 3 / 5; }

    .image-layout-masonry { columns: 2 100px; column-gap: 2cqw; width: 100%; height: 100%; flex: 1; overflow-y: auto; overflow-x: hidden; }
    .image-layout-masonry .grid-img-wrap { break-inside: avoid; margin-bottom: 2cqw; height: auto; }
    .image-layout-masonry .grid-img-wrap img { height: auto; }

    /* Hover Effects */
    .hover-scale:hover { transform: scale(1.08); }
    .grid-img-wrap:has(.hover-scale) { overflow: hidden; }
    
    .hover-grayscale { filter: grayscale(100%); }
    .hover-grayscale:hover { filter: grayscale(0%); }
    
    .hover-blur { filter: blur(5px); }
    .hover-blur:hover { filter: blur(0px); }
    
    .hover-lift:hover { transform: translateY(-10px); box-shadow: 0 10px 20px rgba(0,0,0,0.3); }
    
    .hover-glow:hover { filter: brightness(1.2); box-shadow: 0 0 15px rgba(255,255,255,0.7); }

    .layout-bg-images { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; overflow: hidden; }
    .layout-bg-images .full-img { border-radius: 0; box-shadow: none; }
    .layout-bg-images .image-grid, 
    .layout-bg-images .image-layout-featured, 
    .layout-bg-images .image-layout-featured .featured-others,
    .layout-bg-images .image-layout-carousel,
    .layout-bg-images .image-layout-collage,
    .layout-bg-images .image-layout-masonry { gap: 0; column-gap: 0; border-radius: 0; }
    .layout-bg-images .grid-img-wrap, .layout-bg-images .featured-img-wrap { border-radius: 0; box-shadow: none; }
    .layout-image .overlay { z-index: 10; }
    
    .gallery-title { text-align: center; margin-bottom: 2cqh; z-index: 10; margin-top: auto; }
    .gallery-title h2 { font-size: 6cqh; font-weight: 400; margin: 0 0 0.2em; font-family: var(--heading-font); }
    .gallery-title p { font-size: 3cqh; opacity: 0.8; margin: 0; }
    .gallery-content { display: flex; flex: 1; align-items: stretch; justify-content: center; width: 100%; overflow: hidden; padding-bottom: 2cqh; z-index: 10; }
    
    /* Custom Scrollbar for overflowing content */
    .slide *::-webkit-scrollbar { width: 6px; height: 6px; }
    .slide *::-webkit-scrollbar-track { background: transparent; }
    .slide *::-webkit-scrollbar-thumb { background: rgba(128, 128, 128, 0.3); border-radius: 4px; }
    .slide *::-webkit-scrollbar-thumb:hover { background: rgba(128, 128, 128, 0.5); }
    .scrollable-content { overflow-y: auto; overflow-x: hidden; max-height: 100%; padding-right: 1cqw; }
    
    /* Landscape Layouts */
    @container (min-aspect-ratio: 1/1) {
      .slide.has-logo.layout-content, .slide.has-logo.layout-split { padding-top: 18cqh; }
      .layout-title { justify-content: center; align-items: center; text-align: center; }
      .layout-title h1 { font-size: 8cqh; margin: 0 0 0.2em; font-weight: 300; font-style: italic; line-height: 1.1; letter-spacing: -0.04em; }
      .layout-title p { font-size: 3.5cqh; margin: 0; opacity: 0.6; font-weight: 300; letter-spacing: 0.2em; text-transform: uppercase; }
      
      .layout-content { justify-content: flex-start; }
      .layout-content h2 { font-size: 6cqh; margin: 0 0 0.8em; padding-bottom: 0.3em; border-bottom: 1px solid currentColor; opacity: 0.8; letter-spacing: -0.02em; font-weight: 400; }
      .layout-content .body-text { font-size: 3.5cqh; line-height: 1.8; flex: 1; font-weight: 300; opacity: 0.8; }
      
      .layout-split { flex-direction: row; align-items: center; gap: 6cqw; }
      .layout-split-left { flex: 1; display: flex; flex-direction: column; max-height: 100%; min-height: 0; }
      .layout-split-left h2 { font-size: 6cqh; margin: 0 0 0.4em; letter-spacing: -0.02em; font-weight: 400; flex-shrink: 0; }
      .layout-split-left .body-text { font-size: 3.5cqh; line-height: 1.8; opacity: 0.8; margin: 0; font-weight: 300; flex: 1; min-height: 0; }
      .layout-split-right { flex: 1; height: 100%; display: flex; align-items: center; justify-content: center; min-height: 0; }
      
      .layout-image { padding: 0; position: relative; }
      .layout-image .overlay { position: absolute; bottom: 0; left: 0; right: 0; padding: 8cqw; background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 60%, transparent 100%); color: white; }
      .layout-image h2 { font-size: 6cqh; margin: 0 0 0.2em; font-weight: 400; font-style: italic; letter-spacing: -0.02em; }
      .layout-image p { font-size: 3.5cqh; margin: 0; opacity: 0.8; font-weight: 300; letter-spacing: 0.1em; text-transform: uppercase; }
    }

    /* Portrait / Mobile Layouts */
    @container (max-aspect-ratio: 1/1) {
      .slide { padding: 8cqw 6cqw; }
      .slide.has-logo.layout-content, .slide.has-logo.layout-split { padding-top: 24cqw; }
      .layout-title { justify-content: center; align-items: center; text-align: center; }
      .layout-title h1 { font-size: 15cqw; margin: 0 0 0.2em; font-weight: 300; font-style: italic; line-height: 1.1; letter-spacing: -0.04em; }
      .layout-title p { font-size: 5cqw; margin: 0; opacity: 0.6; font-weight: 300; letter-spacing: 0.15em; text-transform: uppercase; }
      
      .layout-content { justify-content: flex-start; }
      .layout-content h2 { font-size: 11cqw; margin: 0 0 0.8em; padding-bottom: 0.3em; border-bottom: 1px solid currentColor; opacity: 0.8; letter-spacing: -0.02em; font-weight: 400; }
      .layout-content .body-text { font-size: 5cqw; line-height: 1.6; flex: 1; font-weight: 300; opacity: 0.8; }
      
      .layout-split { flex-direction: column; align-items: center; gap: 6cqw; justify-content: center;}
      .layout-split-left { flex: 1; display: flex; flex-direction: column; text-align: center; max-height: 50%; min-height: 0; }
      .layout-split-left h2 { font-size: 11cqw; margin: 0 0 0.4em; letter-spacing: -0.02em; font-weight: 400; flex-shrink: 0; }
      .layout-split-left .body-text { font-size: 5cqw; line-height: 1.6; opacity: 0.8; margin: 0; font-weight: 300; flex: 1; min-height: 0; }
      .layout-split-right { flex: 1; width: 100%; display: flex; align-items: center; justify-content: center; min-height: 0; }
      
      .layout-image { padding: 0; position: relative; }
      .layout-image .overlay { position: absolute; bottom: 0; left: 0; right: 0; padding: 8cqw; background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 70%, transparent 100%); color: white; }
      .layout-image h2 { font-size: 11cqw; margin: 0 0 0.2em; font-weight: 400; font-style: italic; letter-spacing: -0.02em; }
      .layout-image p { font-size: 5cqw; margin: 0; opacity: 0.8; font-weight: 300; letter-spacing: 0.1em; text-transform: uppercase; }
    }
    
    /* Staggered content animation */
    .active .stagger-1 { animation: slideUpFade 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards 0.1s; opacity: 0; transform: translateY(20px); }
    .active .stagger-2 { animation: slideUpFade 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards 0.3s; opacity: 0; transform: translateY(20px); }
    .active .stagger-3 { animation: slideUpFade 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards 0.5s; opacity: 0; transform: translateY(20px); }

    @keyframes slideUpFade { to { opacity: 1; transform: translateY(0); filter: blur(0); } from { filter: blur(10px); } }

    /* Controls overlay */
    .controls { position: fixed; bottom: 15px; right: 15px; display: flex; gap: 10px; opacity: 0.3; transition: opacity 0.3s; z-index: 100; }
    .controls:hover { opacity: 1; }
    .btn { background: rgba(0,0,0,0.3); border: 2px solid rgba(255,255,255,0.4); color: white; border-radius: 50%; width: 44px; height: 44px; cursor: pointer; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(8px); transition: all 0.2s; }
    .btn:hover { background: rgba(0,0,0,0.6); transform: scale(1.05); border-color: white;}
    
    /* Progress */
    .progress-track { position: absolute; bottom: 0; left: 0; width: 100%; height: 4px; background: rgba(128,128,128,0.2); }
    .progress-bar { height: 100%; background: currentColor; transition: width 0.3s ease; opacity: 0.5; width: 0%; }
    
    /* Empty state */
    .empty-state { display: flex; width: 100%; height: 100%; align-items: center; justify-content: center; font-size: 2em; opacity: 0.5; }
    
    /* Branding */
    .presentation-logo { position: absolute; top: 4cqw; left: 4cqw; max-height: 12cqh; max-width: 25cqw; object-fit: contain; z-index: 50; pointer-events: none; }
  </style>
</head>
<body>
  <div class="deck">
    <div class="slide-container" id="slides">
      ${settings?.logoUrl ? `<img src="${transformImageUrl(settings.logoUrl)}" class="presentation-logo" alt="Logo" />` : ''}
      ${slidesHTML || '<div class="slide active theme-light layout-title"><h1 class="stagger-1" style="font-size:2em; font-weight:400; font-family:Inter">No slides generated</h1></div>'}
      <div class="progress-track"><div class="progress-bar" id="progress"></div></div>
    </div>
  </div>
  <div class="controls">
    <button class="btn" onclick="prev()" aria-label="Previous slide">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
    </button>
    <button class="btn" onclick="next()" aria-label="Next slide">
       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
    </button>
  </div>
  <script>
    let current = 0;
    const slides = document.querySelectorAll('.slide');
    const progress = document.getElementById('progress');
    
    function updateSlide() {
      if(!slides.length) return;
      slides.forEach((s, i) => {
        if(i === current) {
          s.style.display = 'flex';
          // Trigger reflow for animation restart
          void s.offsetWidth;
          s.classList.add('active');
        } else {
          s.classList.remove('active');
          s.style.display = 'none';
        }
      });
      if(progress) progress.style.width = ((current + 1) / slides.length) * 100 + '%';
    }
    
    function next() {
      if (current < slides.length - 1) {
        current++;
        updateSlide();
      }
    }
    
    function prev() {
      if (current > 0) {
        current--;
        updateSlide();
      }
    }
    
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        next();
      }
      if (e.key === 'ArrowLeft') {
         e.preventDefault();
         prev();
      }
    });
    
    document.addEventListener('click', (e) => {
      if(!e.target.closest('button')) {
        if(e.clientX > window.innerWidth / 2) next();
        else prev();
      }
    });

    let touchStartX = 0;
    document.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; });
    document.addEventListener('touchend', e => {
      if (e.changedTouches[0].screenX < touchStartX - 50) next();
      if (e.changedTouches[0].screenX > touchStartX + 50) prev();
    });

    updateSlide();
  </script>
</body>
</html>`;
}

function escapeHtml(unsafe: string) {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function transformImageUrl(url: string): string {
  if (!url) return '';
  
  // Format 1: https://drive.google.com/file/d/FILE_ID/view
  const driveRegex = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/;
  const match = url.match(driveRegex);
  if (match && match[1]) {
    return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1920-h1080`;
  }
  
  // Format 2: https://drive.google.com/open?id=FILE_ID
  const driveOpenRegex = /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/;
  const matchOpen = url.match(driveOpenRegex);
  if (matchOpen && matchOpen[1]) {
    return `https://drive.google.com/thumbnail?id=${matchOpen[1]}&sz=w1920-h1080`;
  }

  return url;
}
