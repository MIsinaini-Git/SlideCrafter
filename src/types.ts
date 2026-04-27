export interface Slide {
  id: string;
  theme: 'theme-light' | 'theme-dark' | 'theme-gradient' | 'theme-custom';
  customColors?: {
    background: string;
    text: string;
  };
  typography?: {
    headingFont: string;
    bodyFont: string;
  };
  transition: 
    | 'none' | 'cut' | 'fade' | 'push' | 'wipe' | 'split' | 'reveal' | 'random-bars' | 'shape' 
    | 'cover' | 'uncover' | 'flash' | 'fly-through' | 'warp' | 'gallery' | 'cube' | 'flip' | 'fall-over' | 'switch' | 'orbit' | 'doors' | 'window' | 'ferris-wheel' | 'rotate' | 'conveyor' | 'pan' | 'glitter' | 'vortex' | 'shred' | 'honeycomb' | 'ripple'
    | 'morph' | 'fade-dynamic' | 'pan-dynamic';
  layout: 'layout-title' | 'layout-content' | 'layout-split' | 'layout-image' | 'layout-gallery';
  titleAlign?: 'left' | 'center' | 'right' | 'justify';
  contentAlign?: 'left' | 'center' | 'right' | 'justify';
  imageHoverEffect?: 'none' | 'scale' | 'grayscale' | 'blur' | 'lift' | 'glow';
  imageLayout?: 'grid' | 'masonry' | 'carousel' | 'featured' | 'collage';
  title: string;
  subtitle: string;
  content: string;
  images: string[];
}

