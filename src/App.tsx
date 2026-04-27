import React, { useState } from 'react';
import { LayoutTemplate, Type, Image as ImageIcon, Plus, Trash2, Download, Play, SplitSquareHorizontal, Monitor, Smartphone, Tablet, AlignLeft, AlignCenter, AlignRight, AlignJustify } from 'lucide-react';
import { Slide } from './types';
import { generateHTML } from './lib/exportUtils';
import { SlidePreview } from './components/SlidePreview';

const GOOGLE_FONTS = [
  'Inter', 'Playfair Display', 'Space Grotesk', 'Roboto', 'Lora', 'Montserrat', 'Open Sans', 'Oswald', 'Raleway', 'Merriweather', 'Poppins'
];

const defaultSlide: Slide = {
  id: crypto.randomUUID(),
  theme: 'theme-light',
  typography: {
    headingFont: 'Playfair Display',
    bodyFont: 'Inter',
  },
  customColors: { background: '#FDFCFB', text: '#1A1A1A' },
  transition: 'fade',
  layout: 'layout-title',
  titleAlign: 'left',
  contentAlign: 'left',
  title: 'New Presentation',
  subtitle: 'A beautiful story',
  content: '',
  images: []
};

import { PresentationSettings } from './lib/exportUtils';

export default function App() {
  const [slides, setSlides] = useState<Slide[]>([defaultSlide]);
  const [globalSettings, setGlobalSettings] = useState<PresentationSettings>({ logoUrl: '' });
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [viewportSize, setViewportSize] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const activeSlide = slides[activeIndex] || slides[0];

  const updateActiveSlide = (updates: Partial<Slide>) => {
    setSlides(slides.map((s, i) => i === activeIndex ? { ...s, ...updates } : s));
  };


  const addSlide = () => {
    const newSlide = { ...defaultSlide, id: crypto.randomUUID(), title: 'New Slide', subtitle: '' };
    setSlides([...slides, newSlide]);
    setActiveIndex(slides.length);
  };

  const deleteSlide = (index: number) => {
    if (slides.length <= 1) return;
    const newSlides = slides.filter((_, i) => i !== index);
    setSlides(newSlides);
    setActiveIndex(Math.min(activeIndex, newSlides.length - 1));
  };

  const handleExport = () => {
    const html = generateHTML(slides, globalSettings);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presentation.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isPreviewMode) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F0F0F] flex flex-col">
        <div className="flex items-center justify-between p-6 bg-[#121212] border-b border-white/10 text-[#E0E0E0] z-10 absolute top-0 left-0 right-0 opacity-0 hover:opacity-100 transition-opacity">
          <div className="text-[11px] uppercase tracking-[0.2em] font-bold">Preview Mode (Use Arrow Keys)</div>
          <button onClick={() => setIsPreviewMode(false)} className="px-4 py-1.5 border border-white/20 text-[11px] uppercase tracking-widest hover:bg-white hover:text-black transition-colors font-medium">Exit Preview</button>
        </div>
        <iframe
          className="w-full h-full border-none"
          srcDoc={generateHTML(slides, globalSettings)}
          title="Full Presentation Preview"
          sandbox="allow-scripts"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#0F0F0F] text-[#E0E0E0] font-sans">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-8 bg-[#121212] border-b border-white/10">
        <div className="flex items-center gap-2">
          <LayoutTemplate className="w-4 h-4 text-white" />
          <h1 className="text-xs font-bold tracking-widest uppercase">SlideCraft</h1>
        </div>
        
        {/* Responsive Toggles */}
        <div className="flex items-center gap-1 bg-[#1A1A1A] p-1 rounded-md border border-white/10">
          <button 
            onClick={() => setViewportSize('desktop')}
            className={`p-1.5 rounded-sm transition-colors ${viewportSize === 'desktop' ? 'bg-[#2A2A2A] text-white' : 'text-white/40 hover:text-white/80'}`}
            title="Desktop View"
          ><Monitor className="w-4 h-4" /></button>
          <button 
            onClick={() => setViewportSize('tablet')}
            className={`p-1.5 rounded-sm transition-colors ${viewportSize === 'tablet' ? 'bg-[#2A2A2A] text-white' : 'text-white/40 hover:text-white/80'}`}
            title="Tablet View"
          ><Tablet className="w-4 h-4" /></button>
          <button 
            onClick={() => setViewportSize('mobile')}
            className={`p-1.5 rounded-sm transition-colors ${viewportSize === 'mobile' ? 'bg-[#2A2A2A] text-white' : 'text-white/40 hover:text-white/80'}`}
            title="Mobile View"
          ><Smartphone className="w-4 h-4" /></button>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsPreviewMode(true)}
            className="flex items-center gap-2 px-4 py-1.5 border border-white/20 text-[11px] uppercase tracking-widest hover:bg-white/10 transition-colors"
          >
            <Play className="w-4 h-4" /> Preview
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-1.5 bg-white text-black text-[11px] font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors"
          >
            <Download className="w-4 h-4" /> Export HTML
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 overflow-hidden relative">
        {/* Left Sidebar - Thumbnails */}
        <div className="w-56 bg-[#141414] border-r border-white/10 flex flex-col">
          <div className="p-4 border-b border-white/10">
            <button 
              onClick={addSlide}
              className="w-full flex items-center justify-center gap-2 py-2 border border-white/10 text-[10px] uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Slide
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {slides.map((slide, i) => (
              <div 
                key={slide.id} 
                className={`relative group cursor-pointer transition-all ${i === activeIndex ? 'border-white/40' : 'border-transparent hover:border-white/10'}`}
                onClick={() => setActiveIndex(i)}
              >
                <div className={`aspect-video bg-[#1A1A1A] border ${i === activeIndex ? 'border-white/40' : 'border-white/5 opacity-60 group-hover:opacity-100'} rounded-sm overflow-hidden pointer-events-none relative`}>
                   {/* Tiny static preview */}
                   <div className={`absolute inset-0 flex flex-col items-center justify-center p-2 text-center text-[0.4rem] ${slide.theme === 'theme-light' ? 'bg-[#FDFCFB] text-black' : slide.theme === 'theme-dark' ? 'bg-[#121212] text-white' : 'bg-gradient-to-br from-gray-800 to-gray-900 text-white'}`}>
                      <div className="font-serif italic font-light truncate w-full text-[8px]">{slide.title || 'Untitled'}</div>
                   </div>
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteSlide(i); }}
                    className="p-1 border border-white/10 bg-[#1A1A1A] text-white/50 hover:text-red-400 rounded-sm transition-colors"
                    title="Delete Slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="mt-1 text-[10px] text-center opacity-80 uppercase tracking-widest text-[#E0E0E0]">Slide {i + 1}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Center - Preview & Edit Space */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#1A1A1A] relative items-center justify-center p-12">
           <div 
             className={`transition-all duration-500 overflow-hidden bg-[#FDFCFB] border border-white/5 shadow-2xl relative flex mx-auto ${
               viewportSize === 'desktop' ? 'w-full max-w-5xl aspect-video relative' :
               viewportSize === 'tablet' ? 'h-full max-h-[800px] w-auto aspect-[3/4]' :
               'h-full max-h-[700px] w-auto aspect-[9/16] rounded-[2rem] border-8 border-[#333]'
             }`}
           >
             <SlidePreview slide={activeSlide} settings={globalSettings} />
           </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-64 bg-[#141414] border-l border-white/10 flex flex-col overflow-y-auto">
          <div className="p-6 border-b border-white/10">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold">Properties</h3>
          </div>
          
          <div className="p-6 space-y-8">
            {/* Global Settings */}
            <section className="space-y-3 pb-8 border-b border-white/10">
              <p className="text-[10px] uppercase opacity-40 mb-3 tracking-tighter block text-[#4ade80]">Global Branding</p>
              <div className="space-y-1.5 flex flex-col">
                <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Logo URL</label>
                <input 
                  type="text" 
                  value={globalSettings.logoUrl || ''}
                  onChange={(e) => setGlobalSettings({ ...globalSettings, logoUrl: e.target.value })}
                  className="w-full bg-[#1F1F1F] border border-[#4ade80]/20 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-[#4ade80]/60 transition-colors rounded-sm"
                  placeholder="https://..."
                />
              </div>
            </section>

            {/* Layout Selection */}
            <section className="space-y-3">
              <p className="text-[10px] uppercase opacity-40 mb-3 tracking-tighter block">Layout</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'layout-title', icon: Type, label: 'Title' },
                  { id: 'layout-content', icon: LayoutTemplate, label: 'Content' },
                  { id: 'layout-split', icon: SplitSquareHorizontal, label: 'Split' },
                  { id: 'layout-image', icon: ImageIcon, label: 'Image' },
                  { id: 'layout-gallery', icon: ImageIcon, label: 'Gallery' },
                ].map((l) => (
                  <button
                    key={l.id}
                    onClick={() => updateActiveSlide({ layout: l.id as Slide['layout'] })}
                    className={`flex flex-col items-center gap-2 p-3 text-[10px] uppercase font-bold tracking-widest transition-colors border ${activeSlide.layout === l.id ? 'border-white bg-[#1F1F1F] text-white' : 'border-white/10 text-white/50 hover:bg-[#1F1F1F] hover:text-white'}`}
                  >
                    <l.icon className="w-4 h-4 mb-1" />
                    {l.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Content Editing */}
            <section className="space-y-4">
              <p className="text-[10px] uppercase opacity-40 mb-3 tracking-tighter block">Content</p>
              
              <div className="space-y-1.5 flex flex-col">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Title</label>
                  <div className="flex gap-1">
                    {[{ id: 'left', Icon: AlignLeft }, { id: 'center', Icon: AlignCenter }, { id: 'right', Icon: AlignRight }, { id: 'justify', Icon: AlignJustify }].map(({ id, Icon }) => (
                      <button
                        key={`title-${id}`}
                        onClick={() => updateActiveSlide({ titleAlign: id as any })}
                        className={`p-1 rounded-sm ${activeSlide.titleAlign === id ? 'bg-white/20 text-white' : 'text-white/40 hover:text-white/80'}`}
                      >
                        <Icon className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                </div>
                <input 
                  type="text" 
                  value={activeSlide.title}
                  onChange={(e) => updateActiveSlide({ title: e.target.value })}
                  className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors rounded-sm"
                  placeholder="Enter title..."
                />
              </div>

              {(activeSlide.layout === 'layout-title' || activeSlide.layout === 'layout-image') && (
                <div className="space-y-1.5 flex flex-col mt-3">
                  <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Subtitle</label>
                  <input 
                    type="text" 
                    value={activeSlide.subtitle}
                    onChange={(e) => updateActiveSlide({ subtitle: e.target.value })}
                    className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors rounded-sm"
                    placeholder="Enter subtitle..."
                  />
                </div>
              )}

              {(activeSlide.layout === 'layout-content' || activeSlide.layout === 'layout-split') && (
                <div className="space-y-1.5 flex flex-col mt-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Content</label>
                    <div className="flex gap-1">
                      {[{ id: 'left', Icon: AlignLeft }, { id: 'center', Icon: AlignCenter }, { id: 'right', Icon: AlignRight }, { id: 'justify', Icon: AlignJustify }].map(({ id, Icon }) => (
                        <button
                          key={`content-${id}`}
                          onClick={() => updateActiveSlide({ contentAlign: id as any })}
                          className={`p-1 rounded-sm ${activeSlide.contentAlign === id ? 'bg-white/20 text-white' : 'text-white/40 hover:text-white/80'}`}
                        >
                          <Icon className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea 
                    value={activeSlide.content}
                    onChange={(e) => updateActiveSlide({ content: e.target.value })}
                    className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors min-h-[100px] resize-y rounded-sm leading-relaxed"
                    placeholder="Enter body text..."
                  />
                </div>
              )}

              {(activeSlide.layout === 'layout-split' || activeSlide.layout === 'layout-image' || activeSlide.layout === 'layout-gallery') && (
                <div className="space-y-4">
                  <div className="space-y-1.5 flex flex-col mt-3">
                    <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Image URLs (One per line)</label>
                    <textarea 
                      value={activeSlide.images?.join('\n') || ''}
                      onChange={(e) => updateActiveSlide({ images: e.target.value.split('\n') })}
                      className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors min-h-[80px] resize-y rounded-sm leading-relaxed"
                      placeholder="https://..."
                    />
                  </div>
                  
                  <div className="space-y-1.5 flex flex-col mt-3">
                    <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Image Hover Effect</label>
                    <select 
                      value={activeSlide.imageHoverEffect || 'none'}
                      onChange={(e) => updateActiveSlide({ imageHoverEffect: e.target.value as any })}
                      className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors rounded-sm"
                    >
                      <option value="none">None</option>
                      <option value="scale">Scale Up</option>
                      <option value="grayscale">Grayscale to Color</option>
                      <option value="blur">Blur to Clear</option>
                      <option value="lift">Lift & Shadow</option>
                      <option value="glow">Glow Overlay</option>
                    </select>
                  </div>

                  {(activeSlide.layout === 'layout-image' || activeSlide.layout === 'layout-gallery') && (
                    <div className="space-y-1.5 flex flex-col mt-3">
                      <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Image Grid Layout</label>
                      <select 
                        value={activeSlide.imageLayout || 'grid'}
                        onChange={(e) => updateActiveSlide({ imageLayout: e.target.value as any })}
                        className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors rounded-sm"
                      >
                        <option value="grid">Standard Grid</option>
                        <option value="masonry">Masonry</option>
                        <option value="carousel">Carousel (Side by Side)</option>
                        <option value="featured">Featured (1 Big, Others Small)</option>
                        <option value="collage">Collage</option>
                      </select>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Design Options */}
            <section className="space-y-4">
              <p className="text-[10px] uppercase opacity-40 mb-3 tracking-tighter block">Theme & Format</p>
              
              {/* Typography */}
              <div className="space-y-1.5 flex flex-col pt-1">
                <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Heading Font</label>
                <select 
                  value={activeSlide.typography?.headingFont || 'Playfair Display'}
                  onChange={(e) => updateActiveSlide({ typography: { ...(activeSlide.typography || {}), headingFont: e.target.value } as Slide['typography'] })}
                  className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors rounded-sm"
                >
                  {GOOGLE_FONTS.map(font => <option key={font} value={font}>{font}</option>)}
                </select>
              </div>

              <div className="space-y-1.5 flex flex-col mt-2">
                <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Body Font</label>
                <select 
                  value={activeSlide.typography?.bodyFont || 'Inter'}
                  onChange={(e) => updateActiveSlide({ typography: { ...(activeSlide.typography || {}), bodyFont: e.target.value } as Slide['typography'] })}
                  className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors rounded-sm"
                >
                  {GOOGLE_FONTS.map(font => <option key={font} value={font}>{font}</option>)}
                </select>
              </div>

              <div className="space-y-1.5 flex flex-col mt-4">
                <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Theme</label>
                <select 
                  value={activeSlide.theme}
                  onChange={(e) => updateActiveSlide({ theme: e.target.value as Slide['theme'] })}
                  className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors rounded-sm"
                >
                  <option value="theme-light">Editorial Light</option>
                  <option value="theme-dark">Midnight Dark</option>
                  <option value="theme-gradient">Avant-Garde Gradient</option>
                  <option value="theme-custom">Custom Colors</option>
                </select>
              </div>

              {activeSlide.theme === 'theme-custom' && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="space-y-1.5 flex flex-col">
                    <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Background</label>
                    <div className="flex bg-[#1F1F1F] border border-white/10 p-1 rounded-sm">
                      <input 
                        type="color" 
                        value={activeSlide.customColors?.background || '#000000'}
                        onChange={(e) => updateActiveSlide({ customColors: { ...activeSlide.customColors!, background: e.target.value } })}
                        className="w-8 h-6 rounded cursor-pointer shrink-0 border-0 p-0 bg-transparent"
                      />
                      <input 
                        type="text" 
                        value={activeSlide.customColors?.background || '#000000'}
                        onChange={(e) => updateActiveSlide({ customColors: { ...activeSlide.customColors!, background: e.target.value } })}
                        className="w-full bg-transparent px-2 text-[10px] text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5 flex flex-col">
                    <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Text</label>
                    <div className="flex bg-[#1F1F1F] border border-white/10 p-1 rounded-sm">
                      <input 
                        type="color" 
                        value={activeSlide.customColors?.text || '#ffffff'}
                        onChange={(e) => updateActiveSlide({ customColors: { ...activeSlide.customColors!, text: e.target.value } })}
                        className="w-8 h-6 rounded cursor-pointer shrink-0 border-0 p-0 bg-transparent"
                      />
                      <input 
                        type="text" 
                        value={activeSlide.customColors?.text || '#ffffff'}
                        onChange={(e) => updateActiveSlide({ customColors: { ...activeSlide.customColors!, text: e.target.value } })}
                        className="w-full bg-transparent px-2 text-[10px] text-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-1.5 flex flex-col mt-4">
                <label className="text-[9px] opacity-60 mb-1 tracking-widest uppercase">Transition</label>
                <select 
                  value={activeSlide.transition}
                  onChange={(e) => updateActiveSlide({ transition: e.target.value as Slide['transition'] })}
                  className="w-full bg-[#1F1F1F] border border-white/10 px-3 py-2 text-[11px] text-white focus:outline-none focus:border-white/40 transition-colors rounded-sm"
                >
                  <optgroup label="Dasar">
                    <option value="none">None</option>
                    <option value="cut">Cut</option>
                    <option value="fade">Fade</option>
                    <option value="push">Push</option>
                    <option value="wipe">Wipe</option>
                    <option value="split">Split</option>
                    <option value="reveal">Reveal</option>
                    <option value="random-bars">Random Bars</option>
                    <option value="shape">Shape</option>
                  </optgroup>
                  <optgroup label="Menarik">
                    <option value="cover">Cover</option>
                    <option value="uncover">Uncover</option>
                    <option value="flash">Flash</option>
                    <option value="fly-through">Fly Through</option>
                    <option value="warp">Warp</option>
                    <option value="gallery">Gallery</option>
                    <option value="cube">Cube</option>
                    <option value="flip">Flip</option>
                    <option value="fall-over">Fall Over</option>
                    <option value="switch">Switch</option>
                    <option value="orbit">Orbit</option>
                    <option value="doors">Doors</option>
                    <option value="window">Window</option>
                    <option value="ferris-wheel">Ferris Wheel</option>
                    <option value="rotate">Rotate</option>
                    <option value="conveyor">Conveyor</option>
                    <option value="pan">Pan</option>
                    <option value="glitter">Glitter</option>
                    <option value="vortex">Vortex</option>
                    <option value="shred">Shred</option>
                    <option value="honeycomb">Honeycomb</option>
                    <option value="ripple">Ripple</option>
                  </optgroup>
                  <optgroup label="Dinamis">
                    <option value="morph">Morph</option>
                    <option value="fade-dynamic">Fade (Dynamic)</option>
                    <option value="pan-dynamic">Pan (Dynamic)</option>
                  </optgroup>
                </select>
              </div>
            </section>

          </div>
        </div>
      </main>
    </div>
  );
}

