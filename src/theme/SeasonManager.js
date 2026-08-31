/**
 * Season & Palette Manager — Indian Royal Heritage Themes ("Shahi Ritus")
 * Handles Indian seasons (Vasant, Grishma, Sharad/Diwali, Shishir),
 * Day/Night lighting, and rich architectural sandstone palettes.
 */
export const SEASONS = {
  spring: {
    id: 'spring',
    name: 'Spring',
    icon: 'flower',
    day: {
      bg: '#fbf8f2',
      sunLight: '#fff5e6',
      sunIntensity: 2.0,
      ambientLight: '#faeedd',
      ambientIntensity: 1.1,
      waterColor: '#38bdf8',
      roofColor: '#d97706',
      grassColor: '#5da845',
      cliffColor: '#c28858',
      pathColor: '#e8dbca',
      lanternGlow: false,
    },
    night: {
      bg: '#0f172a',
      sunLight: '#93c5fd', // Moonlit cool silver-blue
      sunIntensity: 1.1,
      ambientLight: '#26344d',
      ambientIntensity: 0.9,
      waterColor: '#1d4ed8',
      roofColor: '#92400e',
      grassColor: '#1f4720',
      cliffColor: '#573d2a',
      pathColor: '#6d6153',
      lanternGlow: true,
    },
    treeColors: ['#f472b6', '#ec4899', '#fbcfe8', '#db2777', '#fda4af'], // Holi Gulal pinks
    trunkColor: '#5c3822',
    groundLight: '#d8c5aa', // Natural warm Kota sandstone paving
    groundDark: '#9333ea', // Royal Purple/Magenta
    finderOuter: '#15803d', // Sacred Green
    finderInner: '#166534',
    accentFlowers: ['#f472b6', '#facc15', '#ea580c'],
    particleColor: '#f472b6',
    particleType: 'petals',
    shadowColor: 0x7c583f,
  },
  summer: {
    id: 'summer',
    name: 'Summer',
    icon: 'sun',
    day: {
      bg: '#fdfbf7',
      sunLight: '#fffbeb',
      sunIntensity: 2.2,
      ambientLight: '#fef3c7',
      ambientIntensity: 1.15,
      waterColor: '#0ea5e9',
      roofColor: '#b45309',
      grassColor: '#48bb78',
      cliffColor: '#b57c4c',
      pathColor: '#ede3d4',
      lanternGlow: false,
    },
    night: {
      bg: '#0c1a30',
      sunLight: '#a5f3fc',
      sunIntensity: 1.15,
      ambientLight: '#1e3a5f',
      ambientIntensity: 0.95,
      waterColor: '#0369a1',
      roofColor: '#78350f',
      grassColor: '#164e2d',
      cliffColor: '#4f3521',
      pathColor: '#6e5f4d',
      lanternGlow: true,
    },
    treeColors: ['#10b981', '#059669', '#34d399', '#22c55e', '#4ade80'], // Lush Neem/Peepal Green
    trunkColor: '#523c2a',
    groundLight: '#d5be9b', // Warm Jaisalmer yellow-sandstone paving
    groundDark: '#047857', // Royal Emerald
    finderOuter: '#15803d',
    finderInner: '#14532d',
    accentFlowers: ['#fde047', '#fb923c', '#ffffff'],
    particleColor: '#fef08a',
    particleType: 'sparks',
    shadowColor: 0x6e7d6b,
  },
  autumn: {
    id: 'autumn',
    name: 'Autumn',
    icon: 'cloud-rain',
    day: {
      bg: '#fcf6ee',
      sunLight: '#ffedd5',
      sunIntensity: 2.0,
      ambientLight: '#fed7aa',
      ambientIntensity: 1.1,
      waterColor: '#0284c7',
      roofColor: '#ea580c', // Festive Terracotta
      grassColor: '#b87333', // Golden Sandalwood Grass
      cliffColor: '#a86539',
      pathColor: '#e2d3c2',
      lanternGlow: false,
    },
    night: {
      bg: '#180e29',
      sunLight: '#fed7aa',
      sunIntensity: 1.1,
      ambientLight: '#3b2254',
      ambientIntensity: 0.95,
      waterColor: '#1e3a8a',
      roofColor: '#9a3412',
      grassColor: '#542e13',
      cliffColor: '#4a2c17',
      pathColor: '#695847',
      lanternGlow: true,
    },
    treeColors: ['#ea580c', '#dc2626', '#d97706', '#f97316', '#b91c1c'], // Festive Saffron & Vermillion
    trunkColor: '#4a2717',
    groundLight: '#cfa97d', // Rustic sandstone paving
    groundDark: '#c2410c', // Deep Saffron Red
    finderOuter: '#9a3412',
    finderInner: '#7c2d12',
    accentFlowers: ['#facc15', '#ea580c', '#ef4444'],
    particleColor: '#f59e0b',
    particleType: 'leaves',
    shadowColor: 0x7c4f36,
  },
  winter: {
    id: 'winter',
    name: 'Winter',
    icon: 'snowflake',
    day: {
      bg: '#f0f5fa',
      sunLight: '#f8fafc',
      sunIntensity: 1.8,
      ambientLight: '#e2e8f0',
      ambientIntensity: 1.05,
      waterColor: '#60a5fa',
      roofColor: '#e2e8f0', // Himalayan Snow Peaks
      grassColor: '#bfdbfe', // Morning Mist Frost
      cliffColor: '#94a3b8',
      pathColor: '#cbd5e1',
      lanternGlow: false,
    },
    night: {
      bg: '#0a1428',
      sunLight: '#bfdbfe',
      sunIntensity: 1.0,
      ambientLight: '#1e3052',
      ambientIntensity: 0.9,
      waterColor: '#1d4ed8',
      roofColor: '#64748b',
      grassColor: '#1e3a5f',
      cliffColor: '#334155',
      pathColor: '#475569',
      lanternGlow: true,
    },
    treeColors: ['#e2e8f0', '#cbd5e1', '#94a3b8', '#bae6fd', '#f8fafc'], // Himalayan Pine Frost
    trunkColor: '#334155',
    groundLight: '#b2bec9', // Frosted grey slate cobblestone
    groundDark: '#1e293b', // Deep Slate
    finderOuter: '#334155',
    finderInner: '#0f172a',
    accentFlowers: ['#e0f2fe', '#bae6fd', '#ffffff'],
    particleColor: '#ffffff',
    particleType: 'snow',
    shadowColor: 0x64748b,
  },
};

export const COLOR_PALETTES = [
  { id: 'pink', name: 'Holi Gulal', color: '#f472b6', colors: ['#fbcfe8', '#f9a8d4', '#f472b6', '#ec4899', '#db2777'], dataDark: '#a855f7' },
  { id: 'purple', name: 'Royal Neelam', color: '#a855f7', colors: ['#e9d5ff', '#d8b4fe', '#c084fc', '#a855f7', '#9333ea'], dataDark: '#9333ea' },
  { id: 'red', name: 'Sindoor Red', color: '#ef4444', colors: ['#fecaca', '#f87171', '#ef4444', '#dc2626', '#b91c1c'], dataDark: '#b91c1c' },
  { id: 'gold', name: 'Kesari Gold', color: '#f59e0b', colors: ['#fef3c7', '#fde68a', '#fcd34d', '#f59e0b', '#d97706'], dataDark: '#d97706' },
  { id: 'blue', name: 'Peacock Mayur', color: '#3b82f6', colors: ['#dbeafe', '#93c5fd', '#60a5fa', '#3b82f6', '#2563eb'], dataDark: '#2563eb' },
  { id: 'frost', name: 'Himalayan Mist', color: '#94a3b8', colors: ['#f8fafc', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b'], dataDark: '#334155' },
];

export class ThemeManager {
  constructor(initialSeason = 'spring') {
    this.currentSeason = initialSeason;
    this.customPalette = null;
    this.isNight = false;
    this.listeners = [];
  }

  get activeConfig() {
    const season = SEASONS[this.currentSeason];
    const modeConfig = this.isNight ? season.night : season.day;

    const config = {
      id: season.id,
      name: season.name,
      icon: season.icon,
      isNight: this.isNight,
      bg: modeConfig.bg,
      sunLight: modeConfig.sunLight,
      sunIntensity: modeConfig.sunIntensity,
      ambientLight: modeConfig.ambientLight,
      ambientIntensity: modeConfig.ambientIntensity,
      waterColor: modeConfig.waterColor,
      roofColor: modeConfig.roofColor,
      grassColor: modeConfig.grassColor,
      cliffColor: modeConfig.cliffColor,
      pathColor: modeConfig.pathColor,
      lanternGlow: modeConfig.lanternGlow,
      treeColors: [...season.treeColors],
      trunkColor: season.trunkColor,
      groundLight: season.groundLight,
      groundDark: season.groundDark,
      finderOuter: season.finderOuter,
      finderInner: season.finderInner,
      accentFlowers: season.accentFlowers,
      particleColor: season.particleColor,
      particleType: season.particleType,
      shadowColor: season.shadowColor,
    };

    if (this.customPalette) {
      config.treeColors = [...this.customPalette.colors];
      config.groundDark = this.customPalette.dataDark;
      config.particleColor = this.customPalette.colors[2];
    }

    return config;
  }

  setSeason(seasonId) {
    if (SEASONS[seasonId]) {
      this.currentSeason = seasonId;
      this.notify();
    }
  }

  toggleDayNight() {
    this.isNight = !this.isNight;
    this.notify();
    return this.isNight;
  }

  setDayNight(isNight) {
    this.isNight = Boolean(isNight);
    this.notify();
  }

  setPalette(paletteId) {
    const palette = COLOR_PALETTES.find(p => p.id === paletteId);
    if (palette) {
      this.customPalette = palette;
      this.notify();
    }
  }

  resetPalette() {
    this.customPalette = null;
    this.notify();
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notify() {
    const config = this.activeConfig;
    this.listeners.forEach(callback => callback(config));
  }
}
