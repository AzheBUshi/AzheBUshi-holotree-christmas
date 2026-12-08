export const PARTICLE_COUNT = 4200;
export const PARTICLE_SIZE = 0.055;
export const TREE_HEIGHT = 15;
export const TREE_RADIUS_BASE = 6;
export const CAMERA_FOV = 45;

export const COLOR_PALETTE = {
  primary: '#1fa35a', // 圣诞绿
  secondary: '#ffd76a', // 暖金点缀
  accent: '#ffffff',
  bg: '#030d08',
};

// Helper to generate data URI - ensures no network errors for default images
const generatePlaceholder = (text: string, bg: string, color: string) => {
  const svg = `
  <svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="${bg}" opacity="0.9"/>
    <rect x="14" y="14" width="372" height="372" fill="none" stroke="${color}" stroke-width="3" stroke-opacity="0.45"/>
    <rect x="30" y="30" width="340" height="340" fill="none" stroke="${color}" stroke-width="1" stroke-opacity="0.25"/>
    <circle cx="200" cy="176" r="54" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="5,5">
      <animateTransform attributeName="transform" type="rotate" from="0 200 176" to="360 200 176" dur="10s" repeatCount="indefinite"/>
    </circle>
    <text x="50%" y="176" font-family="monospace" font-size="26" fill="${color}" font-weight="bold" dominant-baseline="middle" text-anchor="middle">${text}</text>
    <text x="50%" y="290" font-family="monospace" font-size="16" fill="${color}" fill-opacity="0.7" dominant-baseline="middle" text-anchor="middle">HOLOTREE</text>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};

export const GALLERY_IMAGES = [
  generatePlaceholder('01', '#0a2a1a', '#7ee0a8'),
  generatePlaceholder('02', '#3a1410', '#ffb4a8'),
  generatePlaceholder('03', '#2a2208', '#ffd76a'),
  generatePlaceholder('04', '#0a2a1a', '#7ee0a8'),
  generatePlaceholder('05', '#3a1410', '#ffb4a8'),
  generatePlaceholder('06', '#2a2208', '#ffd76a'),
  generatePlaceholder('07', '#0a2a1a', '#7ee0a8'),
  generatePlaceholder('08', '#3a1410', '#ffb4a8'),
];
