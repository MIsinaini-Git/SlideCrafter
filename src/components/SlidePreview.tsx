import React, { useEffect, useRef } from 'react';
import { Slide } from '../types';
import { generateHTML } from '../lib/exportUtils';

import { PresentationSettings } from '../lib/exportUtils';

interface SlidePreviewProps {
  slide: Slide;
  isActive?: boolean;
  settings?: PresentationSettings;
}

export function SlidePreview({ slide, isActive = true, settings }: SlidePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (iframeRef.current) {
      // Create a single-slide presentation for preview
      const html = generateHTML([slide], settings);
      iframeRef.current.srcdoc = html;
    }
  }, [slide, isActive, settings]);

  return (
    <div className="w-full h-full flex items-center justify-center relative">
      <iframe
        ref={iframeRef}
        className="w-full h-full border-none"
        title="Slide Preview"
        sandbox="allow-scripts"
      />
      {/* Invisible overlay to block clicks during editing preview unless we want interaction. 
          Actually let's keep it transparent to allow seeing hover states, but block clicks. */}
      <div className="absolute inset-0 z-10" style={{ cursor: 'default' }} />
    </div>
  );
}
