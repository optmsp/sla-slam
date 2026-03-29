const FONT_FAMILY = '"Courier New", monospace';

// Font sizes — all values in px at 800x600 base resolution.
// Scenes scale these relative to actual viewport via theme.scale().
const FONT = {
  // Headings
  screenTitle: 42,
  screenSubtitle: 18,
  roundSplash: 32,
  roundSplashJoke: 16,

  // HUD
  hudLabel: 14,
  hudValue: 14,
  hudPhase: 16,
  hudBudget: 13,

  // Cards — tickets
  ticketTitle: 16,
  ticketFlavor: 13,
  ticketCategory: 12,
  ticketPriority: 13,
  ticketSLA: 13,
  ticketBadge: 10,

  // Cards — action cards
  actionName: 14,
  actionDesc: 11,
  actionBadge: 9,

  // Role select
  roleName: 16,
  roleTagline: 13,
  roleDesc: 11,

  // Buttons
  buttonLabel: 18,
  buttonSmall: 14,

  // Results
  resultTitle: 36,
  resultRating: 30,
  resultTagline: 16,
  resultBreakdown: 14,

  // Toast
  toast: 14,

  // Footer / fine print
  footer: 12,
};

const COLOR = {
  // UI chrome
  bg: '#1a1a2e',
  panelBg: '#16213e',
  cardBg: '#2a2a4a',

  // Text
  textPrimary: '#e0e0e0',
  textSecondary: '#aaa',
  textMuted: '#888',
  textDim: '#555',

  // Priorities
  p1: '#e74c3c',
  p2: '#f39c12',
  p3: '#58d68d',

  // Accents
  accent: '#5dade2',
  accentHover: '#85c1e9',
  success: '#58d68d',
  warning: '#f4d03f',
  danger: '#e74c3c',

  // Satisfaction bar
  satHigh: '#58d68d',
  satMid: '#f39c12',
  satLow: '#e74c3c',

  // Roles
  serviceManager: '#4a90d9',
  dispatcher: '#50c878',
  tech: '#e07c24',
  owner: '#9b59b6',
};

const STYLE = {
  stroke: {
    card: 2,
    cardSelected: 3,
    hudBar: 1,
  },
  padding: {
    cardInner: 16,
    toast: { x: 12, y: 6 },
  },
};

// Helper: build a Phaser text style object
function textStyle(sizeKey, color, opts = {}) {
  return {
    fontFamily: FONT_FAMILY,
    fontSize: FONT[sizeKey],
    color: color || COLOR.textPrimary,
    ...opts,
  };
}

// Helper: scale a font size relative to available width
// Use for elements that need to shrink on small screens
function scaledSize(sizeKey, availableWidth, baseWidth = 800) {
  const ratio = Math.min(1, availableWidth / baseWidth);
  return Math.round(FONT[sizeKey] * ratio);
}

export { FONT_FAMILY, FONT, COLOR, STYLE, textStyle, scaledSize };
