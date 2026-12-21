// Magyar nyelvű letisztult HUD, interaktív Tutorial bekarikázással, SVG ikonok és 3 oszlopos Képességfa
import {
  ABILITIES,
  BANK_CONFIG,
  DRINK_TYPES,
  GUEST_TYPES,
  PATH_KEYS,
  SKILL_TREE_NODES,
  SLOT_REEL_SYMBOLS,
  TOWERS,
  TOWER_ORDER,
  TOWER_UPGRADE_PATHS,
  TURRET_SKILL_IDS,
  WORLD_REGIONS,
  WORLD_REGION_ORDER,
  fmtUpgradeJump,
  getBankPayoutRate,
  getTurretBranchSequence,
  getTurretPathSequence,
  getTurretTrunkSequence,
  getUpcomingBankSchedule,
  rollSlotOutcome,
} from './config.js';
import { applyStaticI18n, formatMilestoneLabel, getLanguage, getLocalizedRegion, t } from './i18n.js';
import { KEYBIND_ORDER, formatKeyCode } from './settings.js';

// Középkori festői SVG ikonok (a HUD tervrajz pontos stílusában!)
export function getSvgIcon(name) {
  const icons = {
    // FELSŐ SÁV IKONOK: Piros szív + habzó söröskorsó, csiszolt aranyérme, arany csillag
    hp: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M22 40C22 40 6 29.8 4.4 18.2C3.2 10.5 9.2 5 15.8 6.4C19.2 7.1 21.4 9.6 22 11.8C22.6 9.6 24.8 7.1 28.2 6.4C34.8 5 40.8 10.5 39.6 18.2C38 29.8 22 40 22 40Z" fill="#d92b2b" stroke="#520c0c" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M11 13.5C11.6 10.4 14.5 9.2 17.2 10.2" stroke="#ff9494" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="21" y="21" width="15" height="20" rx="2.6" fill="#d88f22" stroke="#4a280a" stroke-width="2.2"/>
      <rect x="21" y="25" width="15" height="3" fill="#5e6573"/>
      <rect x="21" y="34" width="15" height="3" fill="#5e6573"/>
      <path d="M36 25h4a3.2 3.2 0 010 7.5h-4" stroke="#c98b3e" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M19.5 21.5c0-3.2 2.8-5 5.4-4 1.3-2.4 5.2-2.4 6.8-.2 2.6-.7 5.3 1.2 4.8 4.2H19.5z" fill="#fff7e2" stroke="#b89a6a" stroke-width="1.4"/>
      <path d="M24 21.5v5.5" stroke="#fff7e2" stroke-width="3" stroke-linecap="round"/>
    </svg>`,

    gold: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="20" fill="#d48914" stroke="#5c3105" stroke-width="2.6"/>
      <circle cx="24" cy="24" r="16.5" fill="#f7c438" stroke="#ffe999" stroke-width="1.8"/>
      <polygon points="24,11 33,17 33,31 24,37 15,31 15,17" fill="#e59e1c" stroke="#995b08" stroke-width="2"/>
      <polygon points="24,13.5 30.5,18 30.5,30 24,34.5 17.5,30 17.5,18" fill="#ffd859"/>
      <path d="M15 16l6-4M13 24l3-6" stroke="#fff7cc" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
    </svg>`,

    hirnev: `<svg viewBox="0 0 48 48" fill="none">
      <polygon points="24,3.5 29.8,16.2 43.8,17.8 33.4,27.4 36.2,41.4 24,34.4 11.8,41.4 14.6,27.4 4.2,17.8 18.2,16.2" fill="#f2b824" stroke="#5c3506" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="24,5 24,24 18.2,16.2" fill="#fff099"/>
      <polygon points="24,5 29.8,16.2 24,24" fill="#ffd857"/>
      <polygon points="43.8,17.8 24,24 29.8,16.2" fill="#ffe680"/>
      <polygon points="36.2,41.4 24,24 33.4,27.4" fill="#c9800c"/>
      <polygon points="11.8,41.4 24,24 24,34.4" fill="#d99114"/>
      <polygon points="4.2,17.8 18.2,16.2 24,24" fill="#ffdf6b"/>
    </svg>`,

    wave: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 19V5l14 4-14 4" fill="#d97706" stroke="#fde68a" stroke-width="1.6" stroke-linejoin="round"/><line x1="4" y1="4" x2="4" y2="21" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/></svg>`,

    gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.4"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,

    // BAL ALSÓ VENDÉGLISTA BŐRKÖTÉSŰ KÖNYV
    guestBook: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M12 41L31 53L54 38L54 32L31 46L12 35Z" fill="#dfd0b0" stroke="#4a2e16" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M10 34L31 46L55 31L34 19Z" fill="#7c4722" stroke="#2d1709" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M10 34V41L31 53V46Z" fill="#542e14" stroke="#2d1709" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M14 33L31 43L50 31L33 21Z" fill="#9a5c2e" stroke="#4a2811" stroke-width="1.4"/>
      <path d="M27 29.5c2-1.8 5.5-2 7.5-.4 1.5 1.2 1.2 3.8-1 5.2-2.2 1.4-5.6 1.2-7-.5-1.2-1.4-.9-3.1.5-4.3z" fill="#e5be78"/>
      <path d="M26.5 29l-2.5-3.2 4.2 1.4M34.5 29l3.2-2.2-1.4 3.8" stroke="#e5be78" stroke-width="2" stroke-linecap="round"/>
      <path d="M38 45v11l3.5-2.6L45 56V41" fill="#c92e2e" stroke="#4a0f0f" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="15" cy="34" r="2.2" fill="#e5b84c" stroke="#3d240b" stroke-width="1.2"/>
      <circle cx="31" cy="43.5" r="2.2" fill="#e5b84c" stroke="#3d240b" stroke-width="1.2"/>
      <circle cx="50" cy="31" r="2.2" fill="#e5b84c" stroke="#3d240b" stroke-width="1.2"/>
      <circle cx="34" cy="21.5" r="2.2" fill="#e5b84c" stroke="#3d240b" stroke-width="1.2"/>
    </svg>`,

    // KIS ITAL IKON (vendég gyengeség buborékhoz & képességfához)
    sor: `<svg viewBox="0 0 32 32" fill="none"><rect x="6" y="10" width="14" height="17" rx="2.5" fill="#e5a324" stroke="#5c3610" stroke-width="1.8"/><path d="M20 13h4a3 3 0 010 6h-4" stroke="#e8c88c" stroke-width="2.5" stroke-linecap="round"/><path d="M5 10c0-3 3-4.5 5.5-3.5C11.5 4.5 15 4.5 16.5 6.5 19 5.5 21.5 7.5 21 10H5z" fill="#fff7e2" stroke="#d4c29a" stroke-width="1.2"/></svg>`,

    // TORONY KÁRTYA ILLUSZTRÁCIÓK (pergamen kerethez)
    sorcsap: `<svg viewBox="0 0 56 56" fill="none">
      <ellipse cx="28" cy="46" rx="18" ry="4.5" fill="#7d532b" opacity="0.35"/>
      <rect x="13" y="34" width="28" height="8" rx="2" fill="#6b3e1b" stroke="#2c1708" stroke-width="2"/>
      <circle cx="19" cy="42" r="6.5" fill="#8c5426" stroke="#2c1708" stroke-width="2"/>
      <circle cx="19" cy="42" r="2.2" fill="#4f5663"/>
      <circle cx="36" cy="42" r="6.5" fill="#8c5426" stroke="#2c1708" stroke-width="2"/>
      <circle cx="36" cy="42" r="2.2" fill="#4f5663"/>
      <g transform="rotate(-24 27 25)">
        <rect x="12" y="15" width="29" height="19" rx="5" fill="#a86730" stroke="#361c09" stroke-width="2.2"/>
        <rect x="18" y="14.5" width="4" height="20" fill="#525a66" stroke="#22262e" stroke-width="1.2"/>
        <rect x="30" y="14.5" width="4" height="20" fill="#525a66" stroke="#22262e" stroke-width="1.2"/>
        <ellipse cx="41" cy="24.5" rx="3.2" ry="8.8" fill="#2c170a" stroke="#d9a43d" stroke-width="1.8"/>
        <path d="M19 15v-4.5h10V15" stroke="#d9a43d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <circle cx="43" cy="18" r="4.5" fill="#fff7e2" stroke="#c9b28a" stroke-width="1.2"/>
      <circle cx="47" cy="22" r="3.2" fill="#fff7e2"/>
    </svg>`,

    palinka: `<svg viewBox="0 0 56 56" fill="none">
      <ellipse cx="28" cy="48" rx="17" ry="3.8" fill="#7d532b" opacity="0.3"/>
      <rect x="27" y="7" width="8" height="6" rx="1.5" fill="#a66832" stroke="#3b200b" stroke-width="1.8"/>
      <path d="M27.5 13h7v7l5.5 6.5v17.5a3 3 0 01-3 3H25a3 3 0 01-3-3V26.5L27.5 20v-7z" fill="#e8c888" stroke="#472a10" stroke-width="2" stroke-linejoin="round"/>
      <path d="M23 30h16v13.5a2 2 0 01-2 2H25a2 2 0 01-2-2V30z" fill="#e0881f"/>
      <rect x="25.5" y="29" width="11" height="8" rx="1" fill="#fff4d6" stroke="#8c5820" stroke-width="1.2"/>
      <path d="M10 34h10l-1.6 13h-6.8L10 34z" fill="#f5e6c8" stroke="#472a10" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M11 39h8l-1.1 7.2h-5.8L11 39z" fill="#f09b24"/>
    </svg>`,

    koktel: `<svg viewBox="0 0 56 56" fill="none">
      <ellipse cx="28" cy="48" rx="14" ry="3.5" fill="#7d532b" opacity="0.3"/>
      <path d="M17 17l-4-8" stroke="#523015" stroke-width="2" stroke-linecap="round"/>
      <path d="M7 15c3-6 11-8 16-3L7 15z" fill="#d93636" stroke="#521212" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="39" cy="18" r="6" fill="#ffcf33" stroke="#8c5a08" stroke-width="1.8"/>
      <circle cx="39" cy="18" r="3.5" fill="#fff099"/>
      <path d="M14 19h28L28 34 14 19z" fill="#ff5c93" stroke="#4a222e" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M18 22h20l-10 10-10-10z" fill="#ff9f43" opacity="0.65"/>
      <line x1="28" y1="34" x2="28" y2="46" stroke="#4a382c" stroke-width="2.8" stroke-linecap="round"/>
      <ellipse cx="28" cy="46.5" rx="9" ry="2.4" fill="#d8e8f0" stroke="#4a382c" stroke-width="1.8"/>
    </svg>`,

    rum: `<svg viewBox="0 0 56 56" fill="none">
      <ellipse cx="29" cy="48" rx="19" ry="3.8" fill="#7d532b" opacity="0.3"/>
      <ellipse cx="38" cy="34" rx="11" ry="13" fill="#8f5526" stroke="#361c0a" stroke-width="2.1"/>
      <path d="M28 28h20M28 40h20" stroke="#464c56" stroke-width="3"/>
      <rect x="13" y="10" width="7" height="5" rx="1.2" fill="#4f2912" stroke="#241006" stroke-width="1.6"/>
      <path d="M13.5 15h6v5l4.5 5v19a2.5 2.5 0 01-2.5 2.5h-10A2.5 2.5 0 019 44V25l4.5-5v-5z" fill="#8c2d19" stroke="#361209" stroke-width="2.1" stroke-linejoin="round"/>
      <rect x="11" y="28" width="11" height="10" rx="1.2" fill="#f4e0b8" stroke="#5c2d10" stroke-width="1.3"/>
      <path d="M13.5 32h6M13.5 35h4.5" stroke="#5c2d10" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,

    rendeles: `<svg viewBox="0 0 56 56" fill="none">
      <ellipse cx="28" cy="48" rx="20" ry="3.8" fill="#7d532b" opacity="0.3"/>
      <polygon points="9,26 47,26 45,45 11,45" fill="#8c5628" stroke="#381d0b" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="6,23 50,23 48,28 8,28" fill="#b8783e" stroke="#381d0b" stroke-width="2" stroke-linejoin="round"/>
      <line x1="20" y1="28" x2="20" y2="44" stroke="#522e14" stroke-width="1.8"/>
      <line x1="36" y1="28" x2="36" y2="44" stroke="#522e14" stroke-width="1.8"/>
      <rect x="31" y="14" width="11" height="9" rx="1.5" fill="#5e6573" stroke="#23272e" stroke-width="1.8"/>
      <circle cx="36.5" cy="18.5" r="2.2" fill="#ffd966"/>
      <rect x="15" y="15" width="7" height="8" rx="1.2" fill="#46965c" stroke="#1e4228" stroke-width="1.6"/>
      <circle cx="26" cy="16" r="4.2" fill="#52c8ff" stroke="#1b4f6e" stroke-width="1.6"/>
    </svg>`,

    darts: `<svg viewBox="0 0 56 56" fill="none">
      <circle cx="28" cy="29" r="20" fill="#23252a" stroke="#111216" stroke-width="2.2"/>
      <circle cx="28" cy="29" r="15.5" fill="#f3e6c8" stroke="#c92e2e" stroke-width="2.8"/>
      <circle cx="28" cy="29" r="10.5" fill="#23252a" stroke="#2e8c4c" stroke-width="2.6"/>
      <circle cx="28" cy="29" r="5.5" fill="#f3e6c8"/>
      <circle cx="28" cy="29" r="2.8" fill="#d93232"/>
      <line x1="28" y1="9" x2="28" y2="49" stroke="#1b1d22" stroke-width="1.1" opacity="0.6"/>
      <line x1="8" y1="29" x2="48" y2="29" stroke="#1b1d22" stroke-width="1.1" opacity="0.6"/>
      <path d="M44 13L30 27" stroke="#ffd447" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="44,13 48,11 45,17" fill="#d93232"/>
    </svg>`,

    biliard: `<svg viewBox="0 0 56 56" fill="none">
      <ellipse cx="28" cy="47" rx="20" ry="4" fill="#7d532b" opacity="0.3"/>
      <rect x="10" y="34" width="5" height="12" rx="1" fill="#5e3416" stroke="#2c1708" stroke-width="1.6"/>
      <rect x="41" y="34" width="5" height="12" rx="1" fill="#5e3416" stroke="#2c1708" stroke-width="1.6"/>
      <polygon points="7,24 28,14 49,24 28,36" fill="#7c4720" stroke="#2c1708" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="12,24 28,17 44,24 28,32" fill="#258f50" stroke="#154d2b" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="7,24 28,36 28,41 7,29" fill="#5e3416" stroke="#2c1708" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="49,24 28,36 28,41 49,29" fill="#4a2810" stroke="#2c1708" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="24" cy="24" r="2.3" fill="#fff"/>
      <circle cx="31" cy="22.5" r="2.2" fill="#ffd23f"/>
      <circle cx="32.5" cy="26" r="2.2" fill="#e03c3c"/>
    </svg>`,

    // JOBB ALSÓ KÉPESSÉG MEDÁL IKONOK
    hazAjandeka: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 4l1.5 5M14 7l3 4M34 7l-3 4" stroke="#fff099" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="rotate(-14 17 28)">
        <rect x="9" y="18" width="13" height="18" rx="2.2" fill="#f0a824" stroke="#4a2608" stroke-width="2"/>
        <path d="M9 22H5.5a2.6 2.6 0 000 6H9" stroke="#e6be7a" stroke-width="2.2"/>
        <path d="M8 18.5c0-2.6 2.5-4 4.8-3 1.2-2 4.2-2 5.4 0 2-.5 4 1 3.8 3H8z" fill="#fff8e6"/>
      </g>
      <g transform="rotate(14 31 28)">
        <rect x="26" y="18" width="13" height="18" rx="2.2" fill="#f0a824" stroke="#4a2608" stroke-width="2"/>
        <path d="M39 22h3.5a2.6 2.6 0 010 6H39" stroke="#e6be7a" stroke-width="2.2"/>
        <path d="M25 18.5c0-2.6 2.5-4 4.8-3 1.2-2 4.2-2 5.4 0 2-.5 4 1 3.8 3H25z" fill="#fff8e6"/>
      </g>
    </svg>`,

    zaroraKolomp: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M9 17c-2 4-2 9 0 13M39 17c2 4 2 9 0 13" stroke="#ffe588" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="rotate(-14 24 22)">
        <path d="M24 9c-7 0-11 5.5-11 13.5v6.5l-3.5 3.5h29L35 29v-6.5C35 14.5 31 9 24 9z" fill="#f2b82c" stroke="#4f2a06" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M19 15c-2.5 2-3.5 6-3.5 11" stroke="#fff2b2" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="24" cy="36.5" r="3.6" fill="#d98916" stroke="#4f2a06" stroke-width="1.8"/>
      </g>
    </svg>`,

    oriashordo: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M6 16h9M4 24h8M7 32h9" stroke="#ffe588" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="28" cy="24" rx="14.5" ry="12.5" fill="#9c5d2a" stroke="#361b08" stroke-width="2.3"/>
      <path d="M19 13.5v21M37 13.5v21" stroke="#464d59" stroke-width="3.4"/>
      <path d="M14 20h28M14 28h28" stroke="#6b3b18" stroke-width="1.8"/>
      <ellipse cx="28" cy="24" rx="4" ry="8" fill="#b57138" opacity="0.45"/>
    </svg>`,

    upgradeArrow: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 4l7 7h-4.5v9h-5v-9H5l7-7z" fill="#fff6d1" stroke="#184a25" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
    sellCoin: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" fill="#ffd447" stroke="#5c2808" stroke-width="1.6"/><path d="M12 7v10M9.5 10h5" stroke="#5c2808" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    padlock: `<svg viewBox="0 0 24 24" fill="none"><rect x="5" y="10" width="14" height="10" rx="2" fill="#d9a43d" stroke="#2c1a0d" stroke-width="1.6"/><path d="M8 10V7.5a4 4 0 018 0V10" stroke="#ffe599" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="15" r="1.6" fill="#2c1a0d"/></svg>`,
    unlockKey: `<svg viewBox="0 0 24 24" fill="none"><circle cx="8" cy="12" r="4.2" fill="#79f298" stroke="#183d22" stroke-width="1.6"/><path d="M12 12h9M17.5 12v3.5M20 12v2.5" stroke="#79f298" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    waveHorn: `<svg viewBox="0 0 28 28" fill="none"><path d="M5 18c4 0 9-2.5 14-8l3 4c-4.5 5.5-9.5 8-17 8v-4z" fill="#ffe082" stroke="#4d140a" stroke-width="1.5" stroke-linejoin="round"/><path d="M18.5 9.5l4-2 2.5 4-4 2-2.5-4z" fill="#ff9f43" stroke="#4d140a" stroke-width="1.3"/></svg>`,
    bossCrown: `<svg viewBox="0 0 28 28" fill="none"><path d="M4 20l2-11 5 5 3-7 3 7 5-5 2 11H4z" fill="#ffd740" stroke="#5c1a0a" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    shieldCrack: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5.5v6c0 5 3.4 9.3 8 10.5 4.6-1.2 8-5.5 8-10.5v-6L12 2z" fill="#7dd3fc" stroke="#ffffff" stroke-width="1.4"/><path d="M13 4l-3 6 4 2-3.5 7.5" stroke="#0c4a6e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    speedRun: `<svg viewBox="0 0 28 28" fill="none"><circle cx="17" cy="6" r="3" fill="#4f7c9e" stroke="#223747" stroke-width="1.4"/><path d="M9 12l5-2 4 3 4-1M14 10l-2 6 4 3-1 5M12 16l-5 4" stroke="#3c6787" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 11h4M3 15h4" stroke="#8cb6d6" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    coinStack: `<svg viewBox="0 0 28 28" fill="none"><ellipse cx="11" cy="21" rx="6.5" ry="3" fill="#d98c16" stroke="#5c3305" stroke-width="1.5"/><ellipse cx="11" cy="17.5" rx="6.5" ry="3" fill="#f2b932" stroke="#5c3305" stroke-width="1.5"/><ellipse cx="11" cy="14" rx="6.5" ry="3" fill="#ffd95e" stroke="#5c3305" stroke-width="1.5"/><ellipse cx="18" cy="22" rx="6" ry="2.8" fill="#d98c16" stroke="#5c3305" stroke-width="1.5"/><ellipse cx="18" cy="18.8" rx="6" ry="2.8" fill="#ffd95e" stroke="#5c3305" stroke-width="1.5"/></svg>`,
    targetCrosshair: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7.5" stroke="#fff6d1" stroke-width="1.8"/><circle cx="12" cy="12" r="2.6" fill="#ffd75e"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="#fff6d1" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    // Képességfa 2. & 3. ág egyedi medál ikonok
    vipDoor: `<svg viewBox="0 0 48 48" fill="none"><path d="M12 42V19c0-7.5 5.4-13 12-13s12 5.5 12 13v23H12z" fill="#7c2832" stroke="#2c140a" stroke-width="2.4"/><path d="M15 41V20c0-5.8 4-10 9-10s9 4.2 9 10v21" stroke="#e5b342" stroke-width="2"/><rect x="18" y="18" width="12" height="7" rx="1.5" fill="#e5b342" stroke="#3b2008" stroke-width="1.4"/><text x="24" y="23.5" text-anchor="middle" fill="#2c1206" font-size="6.5" font-weight="900">VIP</text><circle cx="29" cy="31" r="2.2" fill="#ffd966"/></svg>`,
    cellarDoor: `<svg viewBox="0 0 48 48" fill="none"><path d="M12 42V19c0-7.5 5.4-13 12-13s12 5.5 12 13v23H12z" fill="#6b4222" stroke="#2c1608" stroke-width="2.4"/><line x1="20" y1="9" x2="20" y2="41" stroke="#3d220e" stroke-width="2"/><line x1="28" y1="9" x2="28" y2="41" stroke="#3d220e" stroke-width="2"/><path d="M12 22h24M12 34h24" stroke="#525a66" stroke-width="3"/><circle cx="24" cy="28" r="2.8" fill="#d9a43d" stroke="#261408" stroke-width="1.4"/></svg>`,
    goldBag: `<svg viewBox="0 0 48 48" fill="none"><path d="M17 12l7-5 7 5-3 6h-8l-3-6z" fill="#c79748" stroke="#472a0b" stroke-width="2"/><path d="M11 31c0-9 5.5-14 13-14s13 5 13 14c0 7-5 11-13 11s-13-4-13-11z" fill="#d9a44a" stroke="#472a0b" stroke-width="2.3"/><path d="M18 17h12" stroke="#9e2a2b" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="29" r="6" fill="#ffd857" stroke="#6b3d06" stroke-width="1.8"/><text x="24" y="32" text-anchor="middle" fill="#5c3004" font-size="9" font-weight="900">$</text></svg>`,
    wingedBoot: `<svg viewBox="0 0 48 48" fill="none"><path d="M10 15c6 0 11 2 14 6l-6 4c-4-2-7-4-8-10z" fill="#fff4d6" stroke="#6b4b22" stroke-width="1.8"/><path d="M19 14h10v16l10 3v7H16V14h3z" fill="#8c5426" stroke="#2c1708" stroke-width="2.3" stroke-linejoin="round"/><rect x="15" y="37" width="25" height="4" rx="1.5" fill="#422410"/></svg>`,
    innkeeperAura: `<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="19" fill="#ffe078" fill-opacity="0.22" stroke="#ffd454" stroke-width="2" stroke-dasharray="5 3"/><circle cx="24" cy="17" r="7.5" fill="#ebb588" stroke="#472612" stroke-width="2"/><path d="M17 19c1 6 4 9 7 9s6-3 7-9c-2 1.5-4 1-7 1s-5 .5-7-1z" fill="#5c4638"/><path d="M13 38c0-6 5-10 11-10s11 4 11 10v2H13v-2z" fill="#7c4722" stroke="#2e1608" stroke-width="2"/></svg>`,
    abilityStar: `<svg viewBox="0 0 48 48" fill="none"><polygon points="24,4 29.5,16 43,17.5 33,27 35.5,41 24,34 12.5,41 15,27 5,17.5 18.5,16" fill="#f7c438" stroke="#5c3105" stroke-width="2.2" stroke-linejoin="round"/><rect x="20" y="19" width="8" height="10" rx="1.5" fill="#fff7dc" stroke="#5c3105" stroke-width="1.5"/><path d="M28 21h2.5a2 2 0 010 4H28" stroke="#5c3105" stroke-width="1.6"/></svg>`,
    // 2. & 3. fül felújítás / Kocsmáros ikonok
    floorPlanks: `<svg viewBox="0 0 48 48" fill="none"><path d="M6 28l18-10 18 8-18 10L6 28z" fill="#b87c42" stroke="#3b200c" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 34l18 8 18-10v-6l-18 10-18-8v6z" fill="#7d4a20" stroke="#3b200c" stroke-width="2" stroke-linejoin="round"/><path d="M12 25l18 8M18 21l18 8" stroke="#593314" stroke-width="1.6"/><path d="M27 11l11 5-3 5-5-2-4 7-4-2 5-13z" fill="#c2cad4" stroke="#2c3138" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    chandelier: `<svg viewBox="0 0 48 48" fill="none"><line x1="24" y1="5" x2="24" y2="22" stroke="#424752" stroke-width="2.5"/><path d="M10 27c0 6 6.3 10 14 10s14-4 14-10" stroke="#424752" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="24" cy="27" rx="14" ry="5" stroke="#5c6270" stroke-width="2.4"/><rect x="9" y="18" width="4" height="8" rx="1" fill="#fff4d2" stroke="#6b4818" stroke-width="1.2"/><rect x="22" y="15" width="4" height="9" rx="1" fill="#fff4d2" stroke="#6b4818" stroke-width="1.2"/><rect x="35" y="18" width="4" height="8" rx="1" fill="#fff4d2" stroke="#6b4818" stroke-width="1.2"/><path d="M11 11c2 3 2 5 0 7-2-2-2-4 0-7zM24 8c2 3 2 5 0 7-2-2-2-4 0-7zM37 11c2 3 2 5 0 7-2-2-2-4 0-7z" fill="#ffd447"/></svg>`,
    tavernTable: `<svg viewBox="0 0 48 48" fill="none"><path d="M8 22h32l-3 5H11l-3-5z" fill="#b8763c" stroke="#3b200b" stroke-width="2.2" stroke-linejoin="round"/><rect x="13" y="27" width="4" height="12" fill="#6b3e1b" stroke="#2e1708" stroke-width="1.8"/><rect x="31" y="27" width="4" height="12" fill="#6b3e1b" stroke="#2e1708" stroke-width="1.8"/><rect x="6" y="31" width="9" height="4" rx="1" fill="#9c602c" stroke="#3b200b" stroke-width="1.5"/><rect x="33" y="31" width="9" height="4" rx="1" fill="#9c602c" stroke="#3b200b" stroke-width="1.5"/><rect x="17" y="14" width="6" height="8" rx="1.2" fill="#e5a428" stroke="#4f2906" stroke-width="1.5"/><circle cx="20" cy="13" r="3" fill="#fff7e2"/><rect x="27" y="15" width="4" height="7" rx="1" fill="#fff1c4" stroke="#6b4818" stroke-width="1.3"/><path d="M29 10c1.5 2 1.5 3.5 0 5-1.5-1.5-1.5-3 0-5z" fill="#ffd24c"/></svg>`,
    barCounter: `<svg viewBox="0 0 48 48" fill="none"><rect x="6" y="23" width="36" height="17" rx="2" fill="#7d4a22" stroke="#2e1608" stroke-width="2.2"/><rect x="4" y="20" width="40" height="5" rx="1.5" fill="#b87a42" stroke="#2e1608" stroke-width="2"/><line x1="16" y1="25" x2="16" y2="39" stroke="#424752" stroke-width="2.4"/><line x1="32" y1="25" x2="32" y2="39" stroke="#424752" stroke-width="2.4"/><path d="M16 20v-7h3v3M24 20v-8h3v3M32 20v-7h3v3" stroke="#f0be46" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    fireplace: `<svg viewBox="0 0 48 48" fill="none"><path d="M8 42V15h32v27H8z" fill="#827b73" stroke="#2c2724" stroke-width="2.3"/><rect x="5" y="12" width="38" height="5" rx="1.5" fill="#6b4222" stroke="#2b1608" stroke-width="2"/><path d="M15 42V27c0-5 4-9 9-9s9 4 9 9v15H15z" fill="#291610" stroke="#423b35" stroke-width="2"/><path d="M24 22c5 5 7 9 6 14-1 4-11 4-12 0-1-5 1-9 6-14z" fill="#ff7324"/><path d="M24 28c3 3 4 6 3 9-1 2-5 2-6 0-1-3 0-6 3-9z" fill="#ffe166"/></svg>`,
    rallyShout: `<svg viewBox="0 0 48 48" fill="none"><path d="M9 28l18-11v20L9 28z" fill="#d9a43d" stroke="#422408" stroke-width="2.3" stroke-linejoin="round"/><rect x="13" y="30" width="5" height="9" rx="1.5" fill="#7c4720" stroke="#2e1608" stroke-width="1.8"/><path d="M31 19c3 2.5 3 11.5 0 14M36 14c5 4.5 5 19.5 0 24" stroke="#ffe270" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    // Procedurális Kocsmáros portré SVG (bal felső ÉLET jelvényhez és alsó oktató párbeszédhez!)
    innkeeperPortrait: `<svg viewBox="0 0 120 120" fill="none">
      <defs>
        <radialGradient id="tavBg" cx="50%" cy="38%" r="65%">
          <stop offset="0%" stop-color="#855129"/>
          <stop offset="100%" stop-color="#2e180a"/>
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="59" fill="url(#tavBg)"/>
      <rect x="14" y="16" width="12" height="18" rx="3" fill="#ffbe44" opacity="0.35"/>
      <path d="M16 116c2-24 18-38 44-38s42 14 44 38H16z" fill="#f0e2c4" stroke="#3b200c" stroke-width="3"/>
      <path d="M32 76h56v42H32V76z" fill="#7d4720" stroke="#2e1608" stroke-width="3"/>
      <path d="M36 74l6-18h8l-4 20M84 74l-6-18h-8l4 20" fill="#5e3214" stroke="#2e1608" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="38" y="76" width="9" height="8" rx="1.5" fill="#b8c0cc" stroke="#2b3038" stroke-width="1.8"/>
      <rect x="73" y="76" width="9" height="8" rx="1.5" fill="#b8c0cc" stroke="#2b3038" stroke-width="1.8"/>
      <circle cx="60" cy="46" r="24" fill="#ebb485" stroke="#4a2611" stroke-width="3"/>
      <path d="M44 31c5-6 18-7 28-2" stroke="#f7d5b5" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
      <path d="M37 48c1 20 11 32 23 35 12-3 22-15 23-35-6 5-14 4-23 4s-17 1-23-4z" fill="#5c493d" stroke="#291c14" stroke-width="2.6"/>
      <path d="M46 53c4-4 10-3 14 1 4-4 10-5 14-1" stroke="#3d2e25" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M52 57c4 3.5 12 3.5 16 0" fill="#fff7e6" stroke="#3d2212" stroke-width="1.5"/>
      <circle cx="51" cy="43" r="3" fill="#21140c"/><circle cx="69" cy="43" r="3" fill="#21140c"/>
      <path d="M44 36l12 2M76 36l-12 2" stroke="#3d2c22" stroke-width="3.4" stroke-linecap="round"/>
      <ellipse cx="60" cy="49" rx="5.5" ry="4" fill="#db8e62"/>
      <rect x="72" y="80" width="26" height="32" rx="4" fill="#c98020" stroke="#3b1e08" stroke-width="2.8"/>
      <rect x="72" y="86" width="26" height="4.5" fill="#5e6573"/>
      <rect x="72" y="102" width="26" height="4.5" fill="#5e6573"/>
      <path d="M72 88h-6a4.5 4.5 0 000 12h6" stroke="#5e6573" stroke-width="3.5"/>
      <path d="M69 81c0-5 4.5-8 9-6.5 2.5-4 9-4 11.5 0 4.5-1.5 9 2 8.5 6.5H69z" fill="#fff8e6" stroke="#b89d72" stroke-width="1.8"/>
    </svg>`,

    // VIP SZERENCSEAUTOMATA 3 TÁRCSÁS SZIMBÓLUMOK (Bronz / Ezüst / Arany Korsó Jackpot!)
    bronzeMug: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="21" fill="#5e3418" stroke="#c87d44" stroke-width="2.6"/>
      <rect x="13" y="17" width="18" height="20" rx="3" fill="#c97b3e" stroke="#47220a" stroke-width="2.2"/>
      <path d="M31 21h4.5a3.5 3.5 0 010 8H31" stroke="#d99357" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M12 17.5c0-3.5 3-5.5 6-4.2 1.8-2.8 6.5-2.8 8.2 0 3-1 6 1 5.5 4.2H12z" fill="#fff3d6" stroke="#a67c4e" stroke-width="1.4"/>
    </svg>`,
    bronzeCoin: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="21" fill="#5e3418" stroke="#c87d44" stroke-width="2.6"/>
      <circle cx="24" cy="24" r="14" fill="#d18442" stroke="#52260a" stroke-width="2.2"/>
      <circle cx="24" cy="24" r="10" fill="#e6a160" stroke="#7a3e14" stroke-width="1.5"/>
      <text x="24" y="29" text-anchor="middle" font-size="14" font-weight="900" fill="#4f2208">A</text>
    </svg>`,
    bronzeGear: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="21" fill="#5e3418" stroke="#c87d44" stroke-width="2.6"/>
      <path d="M21 10h6l1.2 4.2a11 11 0 013.4 1.4l3.8-2.2 4.2 4.2-2.2 3.8a11 11 0 011.4 3.4L43 26v6l-4.2 1.2a11 11 0 01-1.4 3.4l2.2 3.8-4.2 4.2-3.8-2.2a11 11 0 01-3.4 1.4L27 48h-6" transform="translate(0 -5) scale(0.84) translate(4.5 4.5)" fill="#cf8548" stroke="#47210a" stroke-width="2.2"/>
      <circle cx="24" cy="24" r="10.5" fill="#d99052" stroke="#47210a" stroke-width="2.2"/>
      <circle cx="24" cy="24" r="4.5" fill="#5e3418" stroke="#f0b984" stroke-width="1.6"/>
    </svg>`,
    silverStar: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="21" fill="#2c3a4f" stroke="#c8dcf2" stroke-width="2.6"/>
      <polygon points="24,8 28.6,18.2 39.8,19.4 31.3,27 33.8,38 24,32.2 14.2,38 16.7,27 8.2,19.4 19.4,18.2" fill="#e6f2ff" stroke="#476182" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="24,13 26.8,19.5 33.5,20.3 28.4,24.9 29.9,31.5 24,28 18.1,31.5 19.6,24.9 14.5,20.3 21.2,19.5" fill="#b4d2f2"/>
    </svg>`,
    silverClover: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="21" fill="#2c3a4f" stroke="#c8dcf2" stroke-width="2.6"/>
      <circle cx="19" cy="18" r="6.5" fill="#dceeff" stroke="#466080" stroke-width="2"/>
      <circle cx="29" cy="18" r="6.5" fill="#dceeff" stroke="#466080" stroke-width="2"/>
      <circle cx="19" cy="28" r="6.5" fill="#b7d4f2" stroke="#466080" stroke-width="2"/>
      <circle cx="29" cy="28" r="6.5" fill="#b7d4f2" stroke="#466080" stroke-width="2"/>
      <path d="M24 30v10" stroke="#e6f2ff" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    silverBell: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="21" fill="#2c3a4f" stroke="#c8dcf2" stroke-width="2.6"/>
      <path d="M24 11c-6.2 0-10 4.6-10 11v6l-3 4h26l-3-4v-6c0-6.4-3.8-11-10-11z" fill="#e3effc" stroke="#455f80" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="24" cy="35" r="3.4" fill="#9bc2eb" stroke="#455f80" stroke-width="1.8"/>
    </svg>`,
    goldMug: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="21" fill="#5e3206" stroke="#ffe57f" stroke-width="3"/>
      <circle cx="24" cy="24" r="17.5" fill="#8f4f08" opacity="0.55"/>
      <rect x="12" y="17" width="19" height="21" rx="3" fill="#ffcf38" stroke="#633304" stroke-width="2.4"/>
      <rect x="12" y="21" width="19" height="3.2" fill="#ffe999"/>
      <rect x="12" y="31" width="19" height="3.2" fill="#ffe999"/>
      <path d="M31 21h5a3.8 3.8 0 010 8.5h-5" stroke="#ffd959" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M10.5 17.5c0-3.8 3.2-6 6.5-4.6 1.8-3 7.2-3 9 0 3.2-1.1 6.5 1.2 6 4.6H10.5z" fill="#fffdf0" stroke="#d9a432" stroke-width="1.6"/>
      <polygon points="36,9 37.5,12.5 41,13 38.2,15.5 39,19 36,17 33,19 33.8,15.5 31,13 34.5,12.5" fill="#fff4a8"/>
    </svg>`,

    // TÖRZSVENDÉG IKON (barátságos bajuszos törzsvendég kalapban, korsóval és beszédbuborékkal)
    torzsvendeg: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M8 42c1-9 7-14 15-14s14 5 15 14H8z" fill="#3a6b48" stroke="#18331f" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M16 29h14v13H16z" fill="#e6d6b5" stroke="#4d361d" stroke-width="1.5"/>
      <circle cx="23" cy="21" r="9" fill="#ebb485" stroke="#4a2611" stroke-width="2.1"/>
      <path d="M13 15c3-5 17-5 20 0H13z" fill="#4f3522" stroke="#24150b" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M29 12l6-4-2 6" fill="#e04f3e" stroke="#5c1710" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="20" cy="20" r="1.4" fill="#21140c"/><circle cx="26" cy="20" r="1.4" fill="#21140c"/>
      <circle cx="23" cy="23" r="2" fill="#d97268"/>
      <path d="M17 25.5c2.5-1.8 4.5-1.5 6 0 1.5-1.5 3.5-1.8 6 0" stroke="#c8c2b6" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="33" y="28" width="9" height="12" rx="1.8" fill="#d99426" stroke="#4a260a" stroke-width="1.8"/>
      <path d="M32 28.5c0-2 2-3.2 4-2.5 1.2-1.5 4-1.5 5 0 1.8-.5 3.5.8 3 2.5H32z" fill="#fff7e2"/>
      <path d="M31 6h12a3 3 0 013 3v6a3 3 0 01-3 3h-5l-4 3.5V18h-3a3 3 0 01-3-3V9a3 3 0 013-3z" fill="#fff7df" stroke="#5c3a16" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="34.5" cy="12" r="1.2" fill="#5c3a16"/><circle cx="38" cy="12" r="1.2" fill="#5c3a16"/><circle cx="41.5" cy="12" r="1.2" fill="#5c3a16"/>
    </svg>`,

    // 4 REJTETT KOCSMA-BERENDEZÉS IKON (Mosdó, Arany Tükör, Házirend & Dorong, Bársonyos Székek)
    restroom: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="7" y="10" width="21" height="31" rx="2" fill="#8f5829" stroke="#361c0a" stroke-width="2.2"/>
      <path d="M5 11h25l-2-5H7l-2 5z" fill="#593215" stroke="#2c1507" stroke-width="2" stroke-linejoin="round"/>
      <rect x="10.5" y="14" width="14" height="25" rx="1.2" fill="#a86b35" stroke="#47250e" stroke-width="1.6"/>
      <path d="M18.5 18a4.2 4.2 0 100 8 3.2 3.2 0 110-8z" fill="#ffe07d" stroke="#5c3b08" stroke-width="1.2"/>
      <circle cx="21.5" cy="27.5" r="1.6" fill="#ffd24c"/>
      <ellipse cx="36.5" cy="39" rx="7.5" ry="3.2" fill="#7a4822" stroke="#301809" stroke-width="2"/>
      <path d="M29.5 29h14l-1.2 10h-11.6L29.5 29z" fill="#9c5e2b" stroke="#361b0a" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="36.5" cy="29" rx="7" ry="2.8" fill="#5cd0f2" stroke="#2a6882" stroke-width="1.6"/>
      <path d="M36.5 20v6M33 22h7" stroke="#d9a43d" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,

    goldMirror: `<svg viewBox="0 0 48 48" fill="none">
      <ellipse cx="24" cy="25" rx="15" ry="19" fill="#d99c26" stroke="#573406" stroke-width="2.4"/>
      <ellipse cx="24" cy="25" rx="11.2" ry="15" fill="#bde9ff" stroke="#75490b" stroke-width="1.8"/>
      <path d="M17 17l7-5M15 26l14-11M18 34l11-9" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
      <path d="M18 8l6-5 6 5" fill="#ffd54f" stroke="#573406" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="24" cy="6.5" r="2.2" fill="#fff4bd"/>
      <circle cx="10" cy="25" r="2.2" fill="#ffe27a" stroke="#573406" stroke-width="1.4"/>
      <circle cx="38" cy="25" r="2.2" fill="#ffe27a" stroke="#573406" stroke-width="1.4"/>
    </svg>`,

    houseRules: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="6" y="8" width="25" height="32" rx="3" fill="#784722" stroke="#2c1608" stroke-width="2.2"/>
      <rect x="9.5" y="11.5" width="18" height="25" rx="1.5" fill="#f2e1bc" stroke="#5c3a18" stroke-width="1.5"/>
      <path d="M13 17h11M13 21.5h11M13 26h8" stroke="#543618" stroke-width="2" stroke-linecap="round"/>
      <circle cx="22.5" cy="31.5" r="3.4" fill="#c72828" stroke="#520e0e" stroke-width="1.4"/>
      <g transform="rotate(14 38 25)">
        <path d="M35 8h7l-1.5 31h-4L35 8z" fill="#8f5626" stroke="#2e1608" stroke-width="2.1" stroke-linejoin="round"/>
        <rect x="34.5" y="13" width="8" height="3.2" fill="#4f5663" stroke="#1e2229" stroke-width="1.2"/>
        <rect x="35" y="21" width="7" height="3" fill="#4f5663" stroke="#1e2229" stroke-width="1.2"/>
      </g>
    </svg>`,

    velvetChair: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="13" y="8" width="22" height="22" rx="4" fill="#592e12" stroke="#261105" stroke-width="2.2"/>
      <rect x="16" y="11" width="16" height="16" rx="2.5" fill="#b31b2f" stroke="#4f0913" stroke-width="1.8"/>
      <circle cx="24" cy="19" r="2.2" fill="#ffd54f"/>
      <circle cx="13.5" cy="8.5" r="2.5" fill="#f0c143" stroke="#573406" stroke-width="1.4"/>
      <circle cx="34.5" cy="8.5" r="2.5" fill="#f0c143" stroke="#573406" stroke-width="1.4"/>
      <path d="M10 29h28l2 6H8l2-6z" fill="#c92238" stroke="#4f0913" stroke-width="2.1" stroke-linejoin="round"/>
      <rect x="11" y="35" width="4" height="9" rx="1" fill="#592e12" stroke="#261105" stroke-width="1.8"/>
      <rect x="33" y="35" width="4" height="9" rx="1" fill="#592e12" stroke="#261105" stroke-width="1.8"/>
    </svg>`,

    // TAPASZTALAT (XP) — lila-arany bölcsesség-kristály & tekercs ikon
    xpIcon: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="20" fill="#462278" stroke="#d9b3ff" stroke-width="2.4"/>
      <polygon points="24,7 36,21 24,41 12,21" fill="#a864ff" stroke="#2e1057" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="24,7 30,21 24,26 18,21" fill="#e5ccff"/>
      <polygon points="24,26 30,21 24,41" fill="#7c38d9"/>
      <circle cx="35" cy="12" r="2.6" fill="#ffe580"/>
    </svg>`,

    // FŐNÖK TEKINTÉLYE (11. nap+ Acélgyomor ellenszere!)
    bossAuthority: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="20" fill="#4f1c7a" stroke="#ffd452" stroke-width="2.6"/>
      <path d="M10 30l4-15 6 7 4-10 4 10 6-7 4 15H10z" fill="#ffd447" stroke="#5c3105" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="11" y="31" width="26" height="5" rx="2" fill="#e5a324" stroke="#5c3105" stroke-width="2"/>
      <circle cx="24" cy="24" r="3" fill="#c77dff" stroke="#3b0e63" stroke-width="1.4"/>
    </svg>`,

    // TORONY SKILLFA & MIKRO-BUFF SPECIÁLIS KÖR-IKONOK
    iconRoll: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M5 17h9M3 24h10M6 31h8" stroke="#ffe07d" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="29" cy="24" rx="14" ry="16" fill="#9c5c26" stroke="#381c08" stroke-width="2.4"/>
      <path d="M16 18h26M16 30h26" stroke="#4d5563" stroke-width="3.2"/>
      <path d="M23 9c-2 9-2 21 0 30M35 9c2 9 2 21 0 30" stroke="#592f10" stroke-width="1.8"/>
      <circle cx="29" cy="24" r="3" fill="#ffd54f" stroke="#5c3105" stroke-width="1.4"/>
    </svg>`,

    iconSpeed: `<svg viewBox="0 0 48 48" fill="none">
      <polygon points="27,5 11,26 22,26 19,43 37,21 25,21" fill="#ffd94a" stroke="#5c3105" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="25,11 16,23 23,23 22,34 32,23 24,23" fill="#fff7cc"/>
    </svg>`,

    iconDmg: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 5c4 8 13 11 13 21a13 13 0 01-26 0c0-7 5-13 8-17 0 4 2 6 4 6-1-4 0-7 1-10z" fill="#ff6b2b" stroke="#521606" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M24 18c3 4 7 6 7 12a7 7 0 01-14 0c0-4 3-8 7-12z" fill="#ffe066"/>
    </svg>`,

    iconShield: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 6l15 5v12c0 10-6.5 16-15 19-8.5-3-15-9-15-19V11l15-5z" fill="#4ea8de" stroke="#143852" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M25 11l-5 10 6 3-5 11" stroke="#fff6d6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    iconSlow: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 6v36M9 15l30 18M39 15L9 33" stroke="#6ee7ff" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="6" fill="#d9f9ff" stroke="#1d6a87" stroke-width="2.2"/>
      <circle cx="24" cy="9" r="3" fill="#b8f3ff"/><circle cx="24" cy="39" r="3" fill="#b8f3ff"/>
      <circle cx="11" cy="16" r="3" fill="#b8f3ff"/><circle cx="37" cy="32" r="3" fill="#b8f3ff"/>
      <circle cx="37" cy="16" r="3" fill="#b8f3ff"/><circle cx="11" cy="32" r="3" fill="#b8f3ff"/>
    </svg>`,

    iconStun: `<svg viewBox="0 0 48 48" fill="none">
      <ellipse cx="24" cy="26" rx="17" ry="8" stroke="#ffe066" stroke-width="2.4" stroke-dasharray="5 4"/>
      <polygon points="14,10 16,15 21,15 17,18 18.5,23 14,20 9.5,23 11,18 7,15 12,15" fill="#ffd447" stroke="#5c3105" stroke-width="1.6"/>
      <polygon points="34,14 35.8,18.2 40,18.5 36.8,21.2 38,25.5 34,23 30,25.5 31.2,21.2 28,18.5 32.2,18.2" fill="#fff099" stroke="#5c3105" stroke-width="1.6"/>
      <polygon points="24,27 25.5,31 29.5,31.2 26.2,33.8 27.5,38 24,35.5 20.5,38 21.8,33.8 18.5,31.2 22.5,31" fill="#ff9e3d" stroke="#5c2805" stroke-width="1.6"/>
    </svg>`,

    iconSplash: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="10" fill="#ff85b3" stroke="#5c1430" stroke-width="2.2"/>
      <circle cx="24" cy="8" r="4" fill="#ffe066" stroke="#5c3105" stroke-width="1.6"/>
      <circle cx="39" cy="16" r="4" fill="#7ef29a" stroke="#184d27" stroke-width="1.6"/>
      <circle cx="38" cy="34" r="4" fill="#6ee7ff" stroke="#154d63" stroke-width="1.6"/>
      <circle cx="10" cy="34" r="4" fill="#ffd166" stroke="#5c3105" stroke-width="1.6"/>
      <circle cx="9" cy="16" r="4" fill="#c77dff" stroke="#3c1161" stroke-width="1.6"/>
      <circle cx="24" cy="40" r="3.5" fill="#ff9f43" stroke="#5c2905" stroke-width="1.6"/>
    </svg>`,

    iconMulti: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M10 38L24 9M10 38L37 18M10 38L40 31" stroke="#ffe066" stroke-width="3.2" stroke-linecap="round"/>
      <polygon points="24,6 28,14 20,13" fill="#ff6b2b" stroke="#4f1606" stroke-width="1.5"/>
      <polygon points="40,16 36,24 31,17" fill="#ff6b2b" stroke="#4f1606" stroke-width="1.5"/>
      <polygon points="43,31 35,36 35,27" fill="#ff6b2b" stroke="#4f1606" stroke-width="1.5"/>
    </svg>`,

    iconRange: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="15" stroke="#52c8ff" stroke-width="2.8" fill="rgba(82,200,255,0.16)"/>
      <circle cx="24" cy="24" r="7" stroke="#ffe066" stroke-width="2.2"/>
      <path d="M24 5v8M24 35v8M5 24h8M35 24h8" stroke="#fff4cc" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="2.5" fill="#ff4d4d"/>
    </svg>`,

    iconCrit: `<svg viewBox="0 0 48 48" fill="none">
      <polygon points="24,4 29,17 43,14 33,25 41,38 27,33 21,44 19,31 6,33 15,23 9,11 21,16" fill="#ff4d4d" stroke="#520c0c" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="24,12 27,20 35,19 29,25 33,33 25,29 21,36 20,28 12,29 18,23 15,16 22,19" fill="#ffe066"/>
    </svg>`,

    bankVault: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="7" y="10" width="34" height="29" rx="4" fill="#6b421c" stroke="#2e1606" stroke-width="2.5"/>
      <rect x="11" y="14" width="26" height="21" rx="2" fill="#8f5b28" stroke="#d9a43d" stroke-width="2"/>
      <circle cx="24" cy="24.5" r="7.5" fill="#d99b1e" stroke="#472706" stroke-width="2.2"/>
      <circle cx="24" cy="24.5" r="3" fill="#fff2b3"/>
      <path d="M24 17v4M24 28v4M16.5 24.5h4M27.5 24.5h4" stroke="#472706" stroke-width="2" stroke-linecap="round"/>
      <rect x="12" y="39" width="6" height="3.5" rx="1" fill="#464c56"/>
      <rect x="30" y="39" width="6" height="3.5" rx="1" fill="#464c56"/>
    </svg>`,
  };

  return icons[name] || icons.gold;
}

// Képesség / mikro-buff tartalmához illő kifejező ikon választása
function pickUpgradeIcon(item, fallback = 'sorcsap') {
  const mods = item?.mods || item?.passiveBonus || {};
  if (mods.rollDistance || mods.rollDistanceAdd) return 'iconRoll';
  if (mods.burstCount || mods.tRatePct || mods.ratePct || mods.rateMult > 1.25) return 'iconSpeed';
  if (mods.multiShot >= 2) return 'iconMulti';
  if (mods.stunDuration) return 'iconStun';
  if (mods.slowFactor && mods.slowFactor < 1) return 'iconSlow';
  if (mods.splashRadius || mods.tSplashPct || (mods.splashMult && mods.splashMult > 1.15)) return 'iconSplash';
  if (mods.shatterThreshold || mods.tTolPct || mods.tolPct || (mods.tolMult && mods.tolMult >= 1.5)) return 'iconShield';
  if (mods.critChance || mods.tCritPct || mods.critPct) return 'iconCrit';
  if (mods.bonusGoldMult || mods.tGoldPct || mods.goldPct || mods.startGold || mods.costRed) return 'gold';
  if (mods.revealRadius || mods.scanBonusPct) return 'rendeles';
  if (mods.tRangePct || mods.rangePct || mods.stationRangePct || (mods.rangeMult && mods.rangeMult > 1.15)) return 'iconRange';
  if (mods.holdBonus) return 'darts';
  if (mods.hirnevPct || mods.hirnevLossRed) return 'hirnev';
  if (mods.moveSpeedPct) return 'heroBoots';
  if (mods.cooldownRed) return 'hazAjandeka';
  if (mods.tDmgPct || mods.dmgPct) return 'iconDmg';
  return item?.icon || fallback;
}

// 100% procedurális, részletes SVG vendég portrék fa talapzaton (zéró külső képfájl!)
function getGuestPortraitHtml(spec) {
  const guestId = spec.id;
  const pedestal = `
    <ellipse cx="62" cy="138" rx="46" ry="11" fill="#7a4c24" stroke="#381d0a" stroke-width="2.4"/>
    <ellipse cx="62" cy="133" rx="44" ry="10" fill="#a86e39" stroke="#381d0a" stroke-width="2.2"/>
    <ellipse cx="62" cy="133" rx="35" ry="6.5" fill="#bc8148" opacity="0.55"/>
  `;

  if (guestId === 'melos') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <rect x="44" y="106" width="14" height="24" rx="4" fill="#3a4c6e" stroke="#1e222e" stroke-width="2.2"/>
      <rect x="66" y="106" width="14" height="24" rx="4" fill="#3a4c6e" stroke="#1e222e" stroke-width="2.2"/>
      <path d="M40 124h19v8a3 3 0 01-3 3H43a3 3 0 01-3-3v-8zM65 124h19v8a3 3 0 01-3 3H68a3 3 0 01-3-3v-8z" fill="#4f2c16" stroke="#241207" stroke-width="2"/>
      <path d="M36 58c0-6 5-11 11-11h30c6 0 11 5 11 11v48H36V58z" fill="#6b3e1f" stroke="#2b1608" stroke-width="2.4"/>
      <rect x="44" y="54" width="36" height="48" rx="4" fill="#d9a574" stroke="#5c3518" stroke-width="1.6"/>
      <path d="M38 50h14v54H38zM72 50h14v54H72z" fill="#7c4724" stroke="#2b1608" stroke-width="2.2"/>
      <rect x="35" y="96" width="54" height="10" rx="2" fill="#422612" stroke="#1f1006" stroke-width="2"/>
      <rect x="57" y="95" width="10" height="12" rx="1.5" fill="#e5b242" stroke="#4f2f08" stroke-width="1.6"/>
      <path d="M36 58c-11 4-14 18-11 32 2 6 9 6 12 1l4-15" fill="#e3a978" stroke="#472814" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M88 58c11 4 14 18 11 30-2 5-9 5-12 0l-4-14" fill="#e3a978" stroke="#472814" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="62" cy="36" r="17" fill="#e8b080" stroke="#472814" stroke-width="2.3"/>
      <path d="M47 38c1 13 8 19 15 19s14-6 15-19c-4 3-8 2-15 2s-11 1-15-2z" fill="#6b3b1e" stroke="#2e1608" stroke-width="2"/>
      <circle cx="56" cy="34" r="2.2" fill="#24140a"/><circle cx="68" cy="34" r="2.2" fill="#24140a"/>
      <path d="M51 29l7 2M73 29l-7 2" stroke="#4a2610" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="54" y="69" width="22" height="24" rx="3" fill="#a8662e" stroke="#361c0a" stroke-width="2.2"/>
      <rect x="54" y="74" width="22" height="4" fill="#525a66"/><rect x="54" y="84" width="22" height="4" fill="#525a66"/>
      <path d="M76 74h5a3.5 3.5 0 010 9h-5" stroke="#855126" stroke-width="2.6"/>
      <path d="M52 70c0-4 3.5-6 7-5 2-3 6.5-3 8.5 0 3.5-1 7 1.5 6.5 5H52z" fill="#fff7e2" stroke="#b89a6a" stroke-width="1.5"/>
    </svg>`;
  }

  if (guestId === 'holgy') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <path d="M42 74L32 128h60L82 74H42z" fill="#822959" stroke="#2e120b" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M47 76L41 128h42L77 76H47z" fill="#f2e6cf" stroke="#7d6448" stroke-width="1.8"/>
      <rect x="46" y="48" width="32" height="30" rx="8" fill="#963368" stroke="#2e120b" stroke-width="2.2"/>
      <path d="M51 50l11 11 11-11" fill="#f2e6cf" stroke="#7d6448" stroke-width="1.6"/>
      <path d="M46 54c-10 4-15 16-14 26 2 4 7 4 9 0l6-12" fill="#f5e9d3" stroke="#5c422a" stroke-width="2"/>
      <path d="M78 54c10 4 15 16 14 26-2 4-7 4-9 0l-6-12" fill="#f5e9d3" stroke="#5c422a" stroke-width="2"/>
      <circle cx="62" cy="34" r="14.5" fill="#f2c49b" stroke="#57351e" stroke-width="2.1"/>
      <path d="M47 32c0-10 7-17 15-17s15 7 15 17c-4-4-9-6-15-6s-11 2-15 6z" fill="#b8742a" stroke="#4f2c0b" stroke-width="2"/>
      <path d="M47 26c1-10 7-15 15-15s14 5 15 15c-5-3-10-4-15-4s-10 1-15 4z" fill="#f7eedb" stroke="#7a6246" stroke-width="1.9"/>
      <circle cx="57" cy="34" r="2" fill="#2e1a0e"/><circle cx="67" cy="34" r="2" fill="#2e1a0e"/>
      <path d="M58 40c2.5 2 5.5 2 8 0" stroke="#994b3b" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M21 54h19l-9.5 11L21 54z" fill="#ff5fa2" stroke="#4a1d2c" stroke-width="1.9" stroke-linejoin="round"/>
      <line x1="30.5" y1="65" x2="30.5" y2="75" stroke="#5c4a3c" stroke-width="2.2"/>
      <line x1="25" y1="75" x2="36" y2="75" stroke="#5c4a3c" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="38" cy="54" r="3.5" fill="#ffd23f" stroke="#8c5a08" stroke-width="1.3"/>
    </svg>`;
  }

  if (guestId === 'uriember') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <rect x="46" y="102" width="12" height="27" rx="3" fill="#2e313b" stroke="#14161c" stroke-width="2.1"/>
      <rect x="66" y="102" width="12" height="27" rx="3" fill="#2e313b" stroke="#14161c" stroke-width="2.1"/>
      <path d="M38 56c0-6 6-10 12-10h24c6 0 12 4 12 10v48H38V56z" fill="#3a4559" stroke="#181c26" stroke-width="2.3"/>
      <polygon points="52,48 72,48 62,84" fill="#f0e4cc" stroke="#6b5c47" stroke-width="1.6"/>
      <path d="M56 58h12l-6 12z" fill="#a82c2c"/>
      <circle cx="62" cy="36" r="14.5" fill="#efc097" stroke="#54331c" stroke-width="2.1"/>
      <rect x="44" y="21" width="36" height="5" rx="2" fill="#252830" stroke="#101217" stroke-width="1.8"/>
      <rect x="49" y="5" width="26" height="17" rx="2" fill="#2e323d" stroke="#101217" stroke-width="2"/>
      <rect x="49" y="17" width="26" height="4" fill="#c93636"/>
      <circle cx="57" cy="35" r="2" fill="#24140a"/>
      <circle cx="68" cy="35" r="4.5" fill="#d8f2ff" fill-opacity="0.55" stroke="#e5b242" stroke-width="1.8"/>
      <path d="M53 42c3-2.5 6-2 9 0 3-2 6-2.5 9 0" stroke="#4f2c14" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="85" y="68" width="11" height="22" rx="2.5" fill="#8c2d19" stroke="#361209" stroke-width="2"/>
      <rect x="88" y="61" width="5" height="7" fill="#4f1b0e"/>
      <rect x="86.5" y="75" width="8" height="7" fill="#f3dfc0"/>
    </svg>`;
  }

  if (guestId === 'adobehajto') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <path d="M36 58L28 128h68L88 58H36z" fill="#3a233d" stroke="#1a0d1c" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M50 56h24v72H50z" fill="#522c4a" stroke="#221024" stroke-width="1.8"/>
      <rect x="42" y="88" width="40" height="8" fill="#241612" stroke="#d9a43d" stroke-width="1.6"/>
      <circle cx="62" cy="37" r="14.5" fill="#e8ba92" stroke="#52321b" stroke-width="2.1"/>
      <path d="M37 26L62 11l25 15-8 4H45l-8-4z" fill="#271b2b" stroke="#110a14" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M53 33l6 2.5M71 33l-6 2.5" stroke="#2e1810" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="57" cy="37" r="1.9" fill="#1e100a"/><circle cx="67" cy="37" r="1.9" fill="#1e100a"/>
      <rect x="24" y="68" width="22" height="26" rx="2.5" fill="#a8242c" stroke="#470e12" stroke-width="2"/>
      <circle cx="35" cy="80" r="4.2" fill="#ffd447" stroke="#5c3105" stroke-width="1.4"/>
      <path d="M84 82c0-7 6-11 11-11s11 4 11 11c0 9-5 15-11 15s-11-6-11-15z" fill="#d4952a" stroke="#4f2c08" stroke-width="2.1"/>
      <path d="M90 71l5-6 5 6" fill="#d4952a" stroke="#4f2c08" stroke-width="1.8"/>
    </svg>`;
  }

  if (guestId === 'agressziv') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <circle cx="62" cy="130" r="42" fill="none" stroke="#ff3b3b" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.75"/>
      <rect x="41" y="102" width="15" height="27" rx="4" fill="#2e2320" stroke="#140e0c" stroke-width="2.2"/>
      <rect x="68" y="102" width="15" height="27" rx="4" fill="#2e2320" stroke="#140e0c" stroke-width="2.2"/>
      <path d="M30 56c0-9 9-14 18-14h28c9 0 18 5 18 14v50H30V56z" fill="#8c1f1f" stroke="#2e0909" stroke-width="2.5"/>
      <path d="M44 48h36v54H44z" fill="#2b2626" stroke="#141111" stroke-width="1.8"/>
      <path d="M52 54h20l-10 24z" fill="#d9a176"/>
      <rect x="30" y="92" width="64" height="10" fill="#241510" stroke="#100906" stroke-width="2"/>
      <rect x="55" y="93" width="14" height="8" rx="1.5" fill="#d9a43d" stroke="#4d2c08" stroke-width="1.5"/>
      <circle cx="24" cy="76" r="10.5" fill="#e59a72" stroke="#4f2414" stroke-width="2.3"/>
      <circle cx="100" cy="76" r="10.5" fill="#e59a72" stroke="#4f2414" stroke-width="2.3"/>
      <circle cx="62" cy="35" r="16.5" fill="#e69b72" stroke="#4d2414" stroke-width="2.3"/>
      <rect x="45" y="23" width="34" height="7" rx="2" fill="#d92424" stroke="#4d0b0b" stroke-width="2"/>
      <path d="M79 25l11-4-3 9-8-2z" fill="#d92424" stroke="#4d0b0b" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M50 32l9 4M74 32l-9 4" stroke="#2b0e08" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="56" cy="37" r="2.2" fill="#210c06"/><circle cx="68" cy="37" r="2.2" fill="#210c06"/>
      <path d="M54 45c3-3 13-3 16 0" stroke="#36130b" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M55 47h14l-4 7h-6l-4-7z" fill="#3a2016"/>
      <circle cx="96" cy="24" r="10" fill="#b81c1c" stroke="#ffe07d" stroke-width="2"/>
      <circle cx="96" cy="24" r="4.5" fill="none" stroke="#fff2cc" stroke-width="1.8"/>
      <path d="M96 16v4M96 28v4M88 24h4M100 24h4" stroke="#fff2cc" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }

  if (guestId === 'budos') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <ellipse cx="62" cy="128" rx="46" ry="12" fill="#74c93a" opacity="0.22"/>
      <circle cx="24" cy="48" r="11" fill="#82db3e" opacity="0.45"/>
      <circle cx="34" cy="36" r="8" fill="#a2eb52" opacity="0.48"/>
      <circle cx="98" cy="46" r="12" fill="#74c93a" opacity="0.42"/>
      <circle cx="90" cy="32" r="7.5" fill="#b4f26b" opacity="0.48"/>
      <path d="M22 68c-4-8 4-12 0-20M102 64c4-8-4-12 0-20" stroke="#7fd93b" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>
      <rect x="44" y="106" width="13" height="23" rx="3" fill="#4a402c" stroke="#1f1a10" stroke-width="2.1"/>
      <rect x="67" y="106" width="13" height="23" rx="3" fill="#4a402c" stroke="#1f1a10" stroke-width="2.1"/>
      <path d="M35 60c0-8 7-13 15-13h24c8 0 15 5 15 13l4 48H31l4-48z" fill="#5e6b3d" stroke="#242b16" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="43" y="72" width="14" height="12" rx="1.5" fill="#7c5d3a" stroke="#2e2011" stroke-width="1.6"/>
      <path d="M46 72v12M54 72v12" stroke="#2e2011" stroke-width="1" stroke-dasharray="2 2"/>
      <path d="M35 96h54" stroke="#8c7a52" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="62" cy="38" r="14.5" fill="#d9bd96" stroke="#473522" stroke-width="2.1"/>
      <path d="M47 30c2-11 10-16 15-16s13 5 15 16H47z" fill="#4d5c32" stroke="#1e2612" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M49 41c2 10 8 15 13 15s11-5 13-15c-4 2-8 2-13 2s-9 0-13-2z" fill="#63513a" stroke="#2b2116" stroke-width="1.8"/>
      <circle cx="57" cy="36" r="2" fill="#211810"/><circle cx="68" cy="38" r="2.4" fill="#211810"/>
      <circle cx="62" cy="40" r="2.8" fill="#c96b6b"/>
      <rect x="86" y="72" width="12" height="24" rx="3" fill="#468c2e" stroke="#193b0e" stroke-width="2"/>
      <rect x="89" y="64" width="6" height="9" fill="#387324" stroke="#193b0e" stroke-width="1.6"/>
      <rect x="88" y="80" width="8" height="7" fill="#e6dcb8"/>
    </svg>`;
  }

  if (guestId === 'dandy') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <rect x="46" y="102" width="12" height="27" rx="3" fill="#efe4cf" stroke="#5c4b34" stroke-width="2"/>
      <rect x="66" y="102" width="12" height="27" rx="3" fill="#efe4cf" stroke="#5c4b34" stroke-width="2"/>
      <path d="M36 58c0-7 7-11 14-11h24c7 0 14 4 14 11l4 48H32l4-48z" fill="#7c2ea8" stroke="#2c0d42" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M53 48h18l-9 32z" fill="#fff7ea" stroke="#b09c7d" stroke-width="1.5"/>
      <circle cx="62" cy="36" r="15" fill="#f2c9a2" stroke="#5c361d" stroke-width="2.1"/>
      <path d="M43 32c-3 8 0 16 6 16M81 32c3 8 0 16-6 16" stroke="#f5f0e4" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="62" cy="21" rx="26" ry="5.5" fill="#4e1b70" stroke="#1f0830" stroke-width="2"/>
      <rect x="48" y="9" width="28" height="13" rx="3" fill="#6a2496" stroke="#1f0830" stroke-width="2"/>
      <path d="M74 14c10-12 22-8 24-2-7 3-15 6-22 8" fill="#52e3e8" stroke="#14585e" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="57" cy="35" r="2" fill="#24140a"/><circle cx="67" cy="35" r="2" fill="#24140a"/>
      <path d="M57 42c3 2.5 7 2.5 10 0" stroke="#783028" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="97" cy="68" rx="11" ry="14" fill="#f0c240" stroke="#5c3606" stroke-width="2.2"/>
      <ellipse cx="97" cy="68" rx="7.5" ry="10.5" fill="#c8f0ff"/>
      <rect x="94.5" y="81" width="5" height="14" rx="2" fill="#f0c240" stroke="#5c3606" stroke-width="1.8"/>
    </svg>`;
  }

  if (guestId === 'baro') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <rect x="42" y="104" width="15" height="25" rx="3.5" fill="#241d29" stroke="#100c14" stroke-width="2.1"/>
      <rect x="67" y="104" width="15" height="25" rx="3.5" fill="#241d29" stroke="#100c14" stroke-width="2.1"/>
      <path d="M26 56c0-9 10-14 20-14h32c10 0 20 5 20 14l4 50H22l4-50z" fill="#751424" stroke="#2c060d" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M32 45h60c3 0 5 5 3 11H29c-2-6 0-11 3-11z" fill="#f5efe2" stroke="#6b5c47" stroke-width="2"/>
      <circle cx="42" cy="50" r="1.8" fill="#241d29"/><circle cx="55" cy="51" r="1.8" fill="#241d29"/><circle cx="70" cy="51" r="1.8" fill="#241d29"/><circle cx="82" cy="50" r="1.8" fill="#241d29"/>
      <path d="M44 58c8 16 28 16 36 0" stroke="#ffd24c" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="62" cy="35" r="15.5" fill="#ebb88e" stroke="#52311b" stroke-width="2.2"/>
      <rect x="45" y="9" width="34" height="18" rx="4" fill="#631120" stroke="#26050b" stroke-width="2.1"/>
      <rect x="43" y="21" width="38" height="6" rx="2.5" fill="#f5efe2" stroke="#5c4d3a" stroke-width="1.8"/>
      <polygon points="62,12 66,17 62,21 58,17" fill="#ffd447" stroke="#5c3105" stroke-width="1.5"/>
      <circle cx="56" cy="34" r="2.1" fill="#24140a"/>
      <circle cx="68" cy="34" r="4.8" fill="#d8f2ff" fill-opacity="0.55" stroke="#ffd24c" stroke-width="2"/>
      <path d="M51 42c4-3 8-2.5 11 0 3-2.5 7-3 11 0" stroke="#d9d2c5" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="98" y1="68" x2="98" y2="128" stroke="#361e10" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="98" cy="65" r="6" fill="#ffd24c" stroke="#5c3105" stroke-width="2"/>
    </svg>`;
  }

  if (guestId === 'boss') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <rect x="38" y="102" width="17" height="28" rx="4" fill="#4a2816" stroke="#1f0e06" stroke-width="2.3"/>
      <rect x="69" y="102" width="17" height="28" rx="4" fill="#4a2816" stroke="#1f0e06" stroke-width="2.3"/>
      <path d="M24 54c0-10 10-16 20-16h36c10 0 20 6 20 16v52H24V54z" fill="#822820" stroke="#2e0c09" stroke-width="2.6"/>
      <path d="M30 48h64v12H30z" fill="#dfd2bc" stroke="#5c4936" stroke-width="1.8"/>
      <rect x="24" y="92" width="76" height="12" fill="#3a2112" stroke="#1a0d05" stroke-width="2.1"/>
      <circle cx="62" cy="98" r="7.5" fill="#ffd24c" stroke="#5c3305" stroke-width="2"/>
      <circle cx="62" cy="34" r="18" fill="#e6ab7c" stroke="#472612" stroke-width="2.4"/>
      <path d="M44 37c1 15 9 23 18 23s17-8 18-23c-5 3-10 2-18 2s-13 1-18-2z" fill="#4f2612" stroke="#240f06" stroke-width="2.2"/>
      <path d="M46 20l4-13 7 7 5-9 5 9 7-7 4 13H46z" fill="#ffd447" stroke="#5c3105" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="55" cy="33" r="2.5" fill="#241008"/><circle cx="69" cy="33" r="2.5" fill="#241008"/>
      <path d="M49 28l9 3M75 28l-9 3" stroke="#36160a" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="96" cy="64" rx="14" ry="18" fill="#8c5426" stroke="#301808" stroke-width="2.3"/>
      <path d="M84 56h24M84 72h24" stroke="#464c56" stroke-width="3.2"/>
    </svg>`;
  }

  if (guestId === 'szurkolo') {
    return `<svg viewBox="0 0 124 152" fill="none">
      ${pedestal}
      <rect x="44" y="104" width="14" height="25" rx="3.5" fill="#222a38" stroke="#10151f" stroke-width="2"/>
      <rect x="66" y="104" width="14" height="25" rx="3.5" fill="#222a38" stroke="#10151f" stroke-width="2"/>
      <path d="M36 56c0-7 8-12 26-12s26 5 26 12v50H36V56z" fill="#1b66c9" stroke="#102e5e" stroke-width="2.4"/>
      <rect x="48" y="45" width="7" height="60" fill="#f5f7fa" opacity="0.85"/>
      <rect x="69" y="45" width="7" height="60" fill="#f5f7fa" opacity="0.85"/>
      <path d="M40 48h44v9H40z" fill="#d62828" stroke="#5e0f0f" stroke-width="1.8"/>
      <rect x="42" y="57" width="10" height="26" rx="2" fill="#f5f7fa" stroke="#5e0f0f" stroke-width="1.5"/>
      <rect x="42" y="65" width="10" height="7" fill="#2ea043"/>
      <circle cx="62" cy="34" r="15" fill="#f0c29c" stroke="#52311b" stroke-width="2.2"/>
      <path d="M47 26c2-11 10-16 15-16s13 5 15 16H47z" fill="#d62828" stroke="#5c0e0e" stroke-width="2"/>
      <rect x="46" y="22" width="32" height="6" rx="2" fill="#f5f7fa" stroke="#5c0e0e" stroke-width="1.6"/>
      <circle cx="62" cy="9" r="5" fill="#2ea043" stroke="#164d22" stroke-width="1.6"/>
      <circle cx="56" cy="34" r="2.2" fill="#24140a"/><circle cx="68" cy="34" r="2.2" fill="#24140a"/>
      <path d="M56 41c4 4 8 4 12 0" stroke="#522614" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="62" cy="86" rx="22" ry="15" fill="#9e5b24" stroke="#3b1e08" stroke-width="2.4"/>
      <ellipse cx="62" cy="77" rx="20" ry="7.5" fill="#f4e8c8" stroke="#d4a438" stroke-width="2.2"/>
      <line x1="28" y1="62" x2="54" y2="76" stroke="#e5c488" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="96" y1="62" x2="70" y2="76" stroke="#e5c488" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`;
  }

  return `<svg viewBox="0 0 124 152" fill="none">
    ${pedestal}
    <path d="M38 60c0-8 8-14 24-14s24 6 24 14v66H38V60z" fill="#6b4b32" stroke="#2c1b0e" stroke-width="2.4"/>
    <circle cx="62" cy="36" r="15" fill="#e8be96" stroke="#4f2e18" stroke-width="2.2"/>
    <circle cx="57" cy="35" r="2" fill="#24140a"/><circle cx="67" cy="35" r="2" fill="#24140a"/>
  </svg>`;
}

export class TavernUI {
  constructor(storage, sfx, settings = null) {
    this.storage = storage;
    this.sfx = sfx;
    this.settings = settings;
    this.game = null;

    this.el = {
      hud: document.getElementById('hud'),
      gold: document.getElementById('hud-gold'),
      hirnev: document.getElementById('hud-hirnev'),
      hudDay: document.getElementById('hud-day'),
      hudClock: document.getElementById('hud-clock'),
      hudPhase: document.getElementById('hud-phase'),
      hudEventPill: document.getElementById('hud-event-pill'),
      shiftForecastBar: document.getElementById('shift-forecast-bar'),
      shiftProgressFill: document.getElementById('shift-progress-fill'),
      btnAfterHoursUpstairs: document.getElementById('btn-after-hours-upstairs'),
      hudBuffsStrip: document.getElementById('hud-buffs-strip'),
      btnHudBank: document.getElementById('btn-hud-bank'),
      hudBankVal: document.getElementById('hud-bank-val'),
      btnUpBank: document.getElementById('btn-up-bank'),
      upBankVal: document.getElementById('up-bank-val'),
      btnCamOverview: document.getElementById('btn-cam-overview'),
      sleepAnalytics: document.getElementById('sleep-analytics'),
      bankruptAnalytics: document.getElementById('bankrupt-analytics'),
      bankModal: document.getElementById('bank-modal'),
      btnCloseBank: document.getElementById('btn-close-bank'),
      bankCashVal: document.getElementById('bank-cash-val'),
      bankVaultVal: document.getElementById('bank-vault-val'),
      bankStreakVal: document.getElementById('bank-streak-val'),
      bankTomorrowPreview: document.getElementById('bank-tomorrow-preview'),
      bankCustomInput: document.getElementById('bank-custom-input'),
      btnBankCustomDep: document.getElementById('btn-bank-custom-dep'),
      btnBankWdAll: document.getElementById('btn-bank-wd-all'),
      bankScheduleList: document.getElementById('bank-schedule-list'),
      tavernDoorTag: document.getElementById('tavern-door-tag'),
      brokenTowerTag: document.getElementById('broken-tower-tag'),
      brokenTowerName: document.getElementById('broken-tower-name'),
      brokenTowerHint: document.getElementById('broken-tower-hint'),
      vipSlotTag: document.getElementById('vip-slot-tag'),
      vipSlotCostHint: document.getElementById('vip-slot-cost-hint'),
      turretCards: document.getElementById('turret-cards'),
      abilityButtons: document.getElementById('ability-buttons'),
      btnSpeedCycle: document.getElementById('btn-speed-cycle'),
      btnHudPause: document.getElementById('btn-hud-pause'),
      btnGuestList: document.getElementById('btn-guest-list'),
      pausedPill: document.getElementById('paused-pill'),
      btnPause: document.getElementById('btn-pause'),
      btnMute: document.getElementById('btn-mute'),
      btnCamFollow: document.getElementById('btn-cam-follow'),
      btnSkillTree: document.getElementById('btn-skill-tree'),
      skillNotifyDot: document.getElementById('skill-notify-dot'),
      buildHint: document.getElementById('build-hint'),
      // Vendéglista könyv & Menü modális ablakok
      guestListModal: document.getElementById('guest-list-modal'),
      guestPageLeft: document.getElementById('guest-page-left'),
      guestPageRight: document.getElementById('guest-page-right'),
      guestPageNumLeft: document.getElementById('guest-page-num-left'),
      guestPageNumRight: document.getElementById('guest-page-num-right'),
      btnGuestPrev: document.getElementById('btn-guest-prev'),
      btnGuestNext: document.getElementById('btn-guest-next'),
      guestBookTabs: Array.from(document.querySelectorAll('.guest-book-tabs .book-tab')),
      btnCloseGuestList: document.getElementById('btn-close-guest-list'),
      pauseMenuModal: document.getElementById('pause-menu-modal'),
      btnResumeGame: document.getElementById('btn-resume-game'),
      btnPauseUpstairs: document.getElementById('btn-pause-upstairs'),
      btnPauseRestart: document.getElementById('btn-pause-restart'),
      btnPauseMainMenu: document.getElementById('btn-pause-mainmenu'),
      // Emeleti hálószoba HUD és 3D [E] világ-címkék
      upstairsWorldLayer: document.getElementById('upstairs-world-layer'),
      upstairsHud: document.getElementById('upstairs-hud'),
      upHirnev: document.getElementById('up-hirnev'),
      upXp: document.getElementById('up-xp'),
      upBuffsStrip: document.getElementById('up-buffs-strip'),
      upDayLabel: document.getElementById('up-day-label'),
      btnUpNewTavern: document.getElementById('btn-up-new-tavern'),
      btnUpMainMenu: document.getElementById('btn-up-mainmenu'),
      upTagBoard: document.getElementById('up-tag-board'),
      upBoardDot: document.getElementById('up-board-dot'),
      upTagHandbook: document.getElementById('up-tag-handbook'),
      upHandbookDot: document.getElementById('up-handbook-dot'),
      upTagBed: document.getElementById('up-tag-bed'),
      upBedTitle: document.getElementById('up-bed-title'),
      upTagChest: document.getElementById('up-tag-chest'),
      upChestTitle: document.getElementById('up-chest-title'),
      sleepTransition: document.getElementById('sleep-transition'),
      sleepBadge: document.getElementById('sleep-badge'),
      sleepTitle: document.getElementById('sleep-title'),
      sleepSubtitle: document.getElementById('sleep-subtitle'),
      sleepStats: document.getElementById('sleep-stats'),
      sleepServed: document.getElementById('sleep-served'),
      sleepHirnevLabel: document.getElementById('sleep-hirnev-label'),
      sleepHirnev: document.getElementById('sleep-hirnev'),
      sleepThirdLabel: document.getElementById('sleep-third-label'),
      sleepClock: document.getElementById('sleep-clock'),
      // Világ-UI: Kocsmáros felirat, Törzsvendég felirat, Tavern Master szobajelzők, Kingdom Rush körmenü
      worldUiLayer: document.getElementById('world-ui-layer'),
      heroNameTag: document.getElementById('hero-name-tag'),
      heroWasdHint: document.getElementById('hero-wasd-hint'),
      regularNameTag: document.getElementById('regular-name-tag'),
      roomBadgeCellar: document.getElementById('room-badge-cellar'),
      roomBadgeVip: document.getElementById('room-badge-vip'),
      iconLockCellar: document.getElementById('icon-lock-cellar'),
      iconLockVip: document.getElementById('icon-lock-vip'),
      rebCostCellar: document.getElementById('reb-cost-cellar'),
      rebCostVip: document.getElementById('reb-cost-vip'),
      radialMenu: document.getElementById('radial-menu'),
      radialName: document.getElementById('radial-name'),
      radialLevel: document.getElementById('radial-level'),
      btnRadialUpgrade: document.getElementById('btn-radial-upgrade'),
      iconRadialUp: document.getElementById('icon-radial-up'),
      radialUpCost: document.getElementById('radial-up-cost'),
      btnRadialSell: document.getElementById('btn-radial-sell'),
      radialSellVal: document.getElementById('radial-sell-val'),
      btnRadialPrio: document.getElementById('btn-radial-prio'),
      radialPrioVal: document.getElementById('radial-prio-val'),
      towerUpgradeDrawer: document.getElementById('tower-upgrade-drawer'),
      guestBarsLayer: document.getElementById('guest-bars-layer'),
      floatingTextLayer: document.getElementById('floating-text-layer'),
      waveBanner: document.getElementById('wave-banner'),
      tooltip: document.getElementById('tooltip'),
      mainMenu: document.getElementById('main-menu'),
      menuRegionBadge: document.getElementById('menu-region-badge'),
      menuDay: document.getElementById('menu-day'),
      menuXp: document.getElementById('menu-xp'),
      menuHirnev: document.getElementById('menu-hirnev'),
      menuBestDay: document.getElementById('menu-best-day'),
      menuServed: document.getElementById('menu-served'),
      btnStartRun: document.getElementById('btn-start-run'),
      btnMenuHandbook: document.getElementById('btn-menu-handbook'),
      btnMenuSkills: document.getElementById('btn-menu-skills'),
      btnNewGameZero: document.getElementById('btn-new-game-zero'),
      btnReplayTutorial: document.getElementById('btn-replay-tutorial'),
      // Teljes újrakezdés 0-ról megerősítő ablak
      resetSaveModal: document.getElementById('reset-save-modal'),
      btnConfirmResetSave: document.getElementById('btn-confirm-reset-save'),
      btnCancelResetSave: document.getElementById('btn-cancel-reset-save'),
      // Parafatabla modál (1. és 2. fül)
      skillModal: document.getElementById('skill-tree-modal'),
      skillHirnevVal: document.getElementById('skill-hirnev-val'),
      stFolderTabs: Array.from(document.querySelectorAll('.st-folder-tabs .st-folder-tab')),
      stCanvasSvg: document.getElementById('st-canvas-svg'),
      stCanvasNodes: document.getElementById('st-canvas-nodes'),
      stMinorStrip: document.getElementById('st-minor-strip'),
      skillDetailBar: document.getElementById('skill-detail-bar'),
      btnCloseSkills: document.getElementById('btn-close-skills'),
      btnCorkboardNewTavern: document.getElementById('btn-corkboard-new-tavern'),
      // „Új kocsma nyitása” megerősítő ablak
      newTavernModal: document.getElementById('new-tavern-modal'),
      btnConfirmNewTavern: document.getElementById('btn-confirm-new-tavern'),
      btnCancelNewTavern: document.getElementById('btn-cancel-new-tavern'),
      // Csőd (Hírnév <= 0) kötelező újrakezdés ablak
      bankruptcyModal: document.getElementById('bankruptcy-modal'),
      bankruptBadge: document.getElementById('bankrupt-badge'),
      bankruptDesc: document.getElementById('bankrupt-desc'),
      bankruptDay: document.getElementById('bankrupt-day'),
      bankruptServed: document.getElementById('bankrupt-served'),
      bankruptNewHirnev: document.getElementById('bankrupt-new-hirnev'),
      btnBankruptRestart: document.getElementById('btn-bankrupt-restart'),
      btnBankruptMenu: document.getElementById('btn-bankrupt-menu'),
      // Tutorial Örökség Szinematic (átskippelhető 4 jelenet + apai örökség választó)
      legacyCinematicModal: document.getElementById('legacy-cinematic-modal'),
      cinematicStage: document.getElementById('cinematic-stage'),
      cinematicChapter: document.getElementById('cinematic-chapter'),
      cinematicArt: document.getElementById('cinematic-art'),
      cinematicTitle: document.getElementById('cinematic-title'),
      cinematicText: document.getElementById('cinematic-text'),
      cinematicChoices: document.getElementById('cinematic-choices'),
      cinematicDots: document.getElementById('cinematic-dots'),
      btnCinematicSkip: document.getElementById('btn-cinematic-skip'),
      btnCinematicHandbook: document.getElementById('btn-cinematic-handbook'),
      btnCinematicNext: document.getElementById('btn-cinematic-next'),
      // Világtérkép — nehézség- és helyszínválasztó modál
      worldMapModal: document.getElementById('world-map-modal'),
      worldMapPins: document.getElementById('world-map-pins'),
      worldMapDetail: document.getElementById('world-map-detail'),
      // VIP Szerencseautomata modál
      slotModal: document.getElementById('slot-machine-modal'),
      slotGoldVal: document.getElementById('slot-gold-val'),
      slotSpinCount: document.getElementById('slot-spin-count'),
      slotReels: [
        document.getElementById('slot-reel-0'),
        document.getElementById('slot-reel-1'),
        document.getElementById('slot-reel-2'),
      ],
      slotResultBox: document.getElementById('slot-result-box'),
      btnSlotSpin: document.getElementById('btn-slot-spin'),
      btnCloseSlot: document.getElementById('btn-close-slot'),
      // „Hogyan vezessünk jó kocsmát?” illusztrált Kézikönyv modál (Tapasztalat XP!)
      handbookModal: document.getElementById('handbook-modal'),
      handbookHirnevVal: document.getElementById('handbook-hirnev-val'),
      handbookXpBanner: document.getElementById('handbook-xp-banner'),
      btnHandbookStartTavern: document.getElementById('btn-handbook-start-tavern'),
      hbSvgLeft: document.getElementById('hb-svg-left'),
      hbNodesLeft: document.getElementById('hb-nodes-left'),
      hbSvgRight: document.getElementById('hb-svg-right'),
      hbNodesRight: document.getElementById('hb-nodes-right'),
      handbookDetailBar: document.getElementById('handbook-detail-bar'),
      btnCloseHandbook: document.getElementById('btn-close-handbook'),
      // Tutorial elemek (Kocsmáros párbeszédablak + bal felső pergamen)
      tutLayer: document.getElementById('tutorial-layer'),
      tutCircle: document.getElementById('tutorial-circle'),
      tutCircleTag: document.getElementById('tutorial-circle-tag'),
      tutCard: document.getElementById('tutorial-card'),
      tutChecklist: document.getElementById('tutorial-checklist'),
      tutStepBadge: document.getElementById('tutorial-step-badge'),
      tutTitle: document.getElementById('tutorial-title'),
      tutBody: document.getElementById('tutorial-body'),
      tutActions: document.getElementById('tutorial-actions'),
      btnTutContinue: document.getElementById('btn-tutorial-continue'),
      btnTutSkip: document.getElementById('btn-tutorial-skip'),
      // Beállítások & FPS & Főmenü gyors sáv
      fpsBadge: document.getElementById('fps-badge'),
      btnHudSettings: document.getElementById('btn-hud-settings'),
      btnUpSettings: document.getElementById('btn-up-settings'),
      btnMenuSettings: document.getElementById('btn-menu-settings'),
      btnMenuSettingsTop: document.getElementById('btn-menu-settings-top'),
      btnMenuLangHu: document.getElementById('btn-menu-lang-hu'),
      btnMenuLangEn: document.getElementById('btn-menu-lang-en'),
      btnPauseSettings: document.getElementById('btn-pause-settings'),
      settingsModal: document.getElementById('settings-modal'),
      settingsBody: document.getElementById('settings-body'),
      settingsRunActions: document.getElementById('settings-run-actions'),
      btnSetRunUpstairs: document.getElementById('btn-set-run-upstairs'),
      btnSetRunRestart: document.getElementById('btn-set-run-restart'),
      btnSetRunMainMenu: document.getElementById('btn-set-run-mainmenu'),
      btnCloseSettings: document.getElementById('btn-close-settings'),
      settingsTabs: Array.from(document.querySelectorAll('.settings-tabs .settings-tab')),
    };

    document.getElementById('kd-portrait-slot').innerHTML = getSvgIcon('innkeeperPortrait');
    document.getElementById('icon-gold').innerHTML = getSvgIcon('gold');
    document.getElementById('icon-hirnev').innerHTML = getSvgIcon('hirnev');
    document.getElementById('icon-hud-bank').innerHTML = getSvgIcon('bankVault');
    document.getElementById('icon-up-hirnev').innerHTML = getSvgIcon('hirnev');
    document.getElementById('icon-up-xp').innerHTML = getSvgIcon('xpIcon');
    document.getElementById('icon-up-bank').innerHTML = getSvgIcon('bankVault');
    document.getElementById('icon-guest-book').innerHTML = getSvgIcon('guestBook');
    document.getElementById('icon-skill-hirnev').innerHTML = getSvgIcon('hirnev');
    document.getElementById('icon-handbook-hirnev').innerHTML = getSvgIcon('xpIcon');
    document.getElementById('icon-slot-gold').innerHTML = getSvgIcon('gold');
    document.getElementById('icon-radial-up').innerHTML = getSvgIcon('upgradeArrow');
    document.getElementById('icon-radial-sell').innerHTML = getSvgIcon('sellCoin');
    document.getElementById('icon-radial-prio').innerHTML = getSvgIcon('targetCrosshair');
    if (this.el.btnHudSettings) this.el.btnHudSettings.innerHTML = getSvgIcon('gear');
    if (this.el.btnUpSettings) this.el.btnUpSettings.innerHTML = getSvgIcon('gear');
    if (this.el.btnMenuSettingsTop) this.el.btnMenuSettingsTop.innerHTML = getSvgIcon('gear');
    const menuGearEl = document.getElementById('icon-menu-gear');
    if (menuGearEl) menuGearEl.innerHTML = getSvgIcon('gear');
    const setTitleGearEl = document.getElementById('icon-settings-title');
    if (setTitleGearEl) setTitleGearEl.innerHTML = getSvgIcon('gear');
    this.el.iconLockCellar.innerHTML = getSvgIcon('padlock');
    this.el.iconLockVip.innerHTML = getSvgIcon('padlock');

    this.guestBarEls = new Map();
    this.buildCardEls = new Map();
    this.abilityBtnEls = new Map();
    this.bannerTimeout = null;
    this.sleepTimeout = null;
    this.slotSpinning = false;
    this.slotTimers = [];
    this.selectedSkillId = 'padloDeszkak';
    this.selectedHandbookSkillId = 'furgeLeptek';
    const alwaysExpand = this.settings?.get('skillDetailsMode') === 'expanded';
    this.skillDetailsExpanded = alwaysExpand;
    this.handbookDetailsExpanded = alwaysExpand;
    this.towerDrawerDetailsExpanded = alwaysExpand;
    this.handbookReturnTo = null;
    this.activeSettingsTab = 'gameplay';
    this.rebindingAction = null;
    this._sellConfirmTowerId = null;
    this.selectedMapRegionId = this.storage.getRegionId();
    this.activeSkillTab = 'tavern';
    this.activeTurretTreeId = 'sorcsap';
    this.guestBookTab = 'melosok';
    this.guestBookSpread = 0;

    // Interaktív Tutorial állapot (4 lépéses Kocsmáros monológ oktatás)
    this.tutorialStep = null; // null | 'move_hero' | 'place_sorcsap' | 'place_rendeles' | 'start_wave'
    this.tutorialTargetGuest = null;
    this.cinematicSceneIdx = 0;
    this.cinematicInfo = null;
    this.selectedLegacySkillId = null;
    this.claimedLegacySkill = null;

    this.rebuildBuildCardsUI();
    this.buildAbilitiesUI();
    this.bindUIEvents();
    this.refreshMainMenuStats();
  }

  attachGame(game) {
    this.game = game;
    this.refreshHUD();
  }

  getEffectiveTowerCost(typeId) {
    const spec = TOWERS[typeId];
    if (!spec) return 0;
    const mult = this.storage.getBonuses().towerCostMult || 1;
    return Math.round((spec.cost * mult) / 5) * 5;
  }

  // Egységes alsó középső pergamen-kártyás sáv (az összes feloldott ágyú és állomás!)
  rebuildBuildCardsUI() {
    this.el.turretCards.innerHTML = '';
    this.buildCardEls.clear();

    let lockedCount = 0;

    for (const id of TOWER_ORDER) {
      const spec = TOWERS[id];
      if (!this.storage.isTowerUnlocked(id)) {
        lockedCount++;
        continue;
      }
      const effCost = this.getEffectiveTowerCost(id);

      const btn = document.createElement('button');
      btn.className = 'build-card';
      btn.dataset.towerId = id;
      btn.innerHTML = `
        <div class="card-portrait">
          <div class="card-parchment">
            <div class="card-svg">${getSvgIcon(id)}</div>
          </div>
        </div>
        <div class="card-name">${spec.shortName}</div>
        <div class="card-cost">${effCost}</div>
      `;

      btn.addEventListener('click', () => {
        if (!this.game) return;
        this.game.selectBuildType(id);
      });

      btn.addEventListener('mouseenter', (e) => {
        this.showTooltip(
          e.clientX,
          e.clientY,
          `${spec.name} (${effCost} Arany)`,
          spec.description,
          id
        );
      });
      btn.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      btn.addEventListener('mouseleave', () => this.hideTooltip());

      this.el.turretCards.appendChild(btn);
      this.buildCardEls.set(id, btn);
    }

    // Ha vannak még feloldható ágyúk/állomások, tegyünk egy illeszkedő kártyát a Képességfához
    if (lockedCount > 0) {
      const chip = document.createElement('button');
      chip.className = 'unlock-more-chip';
      chip.innerHTML = `
        <div class="unlock-portrait">
          <div class="unlock-parchment">+${lockedCount}</div>
        </div>
        <div class="unlock-sub">Új ágyúk</div>
        <div class="unlock-hint">Parafatabla</div>
      `;
      chip.addEventListener('click', () => {
        this.activeSkillTab = 'arsenal';
        this.selectedSkillId = 'sor_t1';
        this.openSkillTree();
      });
      chip.addEventListener('mouseenter', (e) => {
        this.showTooltip(
          e.clientX,
          e.clientY,
          'Új ágyúk és állomások',
          'Az Emeleti hálószoba Parafatabláján [E] oldhatsz fel új italtornyokat (Pálinkatapult, Koktélágyú, Rumos-ágyú) és támogató állomásokat Hírnévért!'
        );
      });
      chip.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      chip.addEventListener('mouseleave', () => this.hideTooltip());
      this.el.turretCards.appendChild(chip);
    }
  }

  buildAbilitiesUI() {
    this.el.abilityButtons.innerHTML = '';
    for (const id of ['hazAjandeka', 'zaroraKolomp', 'oriashordo']) {
      const spec = ABILITIES[id];
      const label = spec.shortName || spec.name;
      const btn = document.createElement('button');
      btn.className = 'ability-btn';
      btn.dataset.abilityId = id;
      btn.innerHTML = `
        <span class="ab-hotkey">${spec.hotkey}</span>
        <div class="ab-medallion">
          <div class="ab-icon">${getSvgIcon(id)}</div>
          <div class="ability-lock-overlay hidden">${getSvgIcon('padlock')}</div>
          <div class="ability-cd-overlay hidden">
            <svg class="ability-cd-ring" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,215,94,0.22)" stroke-width="3"/>
              <circle class="cd-arc" cx="18" cy="18" r="15" fill="none" stroke="#ffd75e" stroke-width="3" stroke-dasharray="94.25" stroke-dashoffset="0"/>
            </svg>
            <span class="cd-secs"></span>
          </div>
        </div>
        <div class="ab-name">${label}</div>
      `;

      btn.addEventListener('click', () => {
        if (!this.storage.isAbilityUnlocked(id)) {
          this.selectedHandbookSkillId = spec.skillId;
          this.openHandbook();
          return;
        }
        if (this.game) this.game.triggerAbility(id);
      });
      btn.addEventListener('mouseenter', (e) => {
        const unlocked = this.storage.isAbilityUnlocked(id);
        if (!unlocked) {
          const cost = this.storage.getSkillCost(spec.skillId);
          this.showTooltip(
            e.clientX,
            e.clientY,
            `${spec.name} — Zárolva`,
            `${spec.description}<br/><span style="color:#d8a8ff">Oldd fel új kocsma nyitásakor a Kézikönyvben (${cost} Tapasztalat)!</span>`,
            id
          );
          return;
        }
        this.game?.showAbilityPreview(id);
        const bonuses = this.storage.getBonuses();
        const cdMult = bonuses.abilityCooldownMult?.[id] ?? bonuses.cooldownMultiplier ?? 1;
        this.showTooltip(
          e.clientX,
          e.clientY,
          `${spec.name} [${spec.hotkey}]`,
          `${spec.description} (Újratöltés: ${Math.round(spec.cooldown * cdMult)} mp)`,
          id
        );
      });
      btn.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      btn.addEventListener('mouseleave', () => {
        this.hideTooltip();
        this.game?.hideAbilityPreview();
      });

      this.el.abilityButtons.appendChild(btn);
      this.abilityBtnEls.set(id, btn);
    }
  }

  startNextDay() {
    this.sfx.ensureContext();
    // Első induláskor vagy új kocsmanyitáskor előbb a Világtérképen választunk országot / nehézséget!
    if (this.storage.needsRegionPick()) {
      this.openWorldMap();
      return;
    }
    this.hideSleepOverlay();
    this.el.mainMenu.classList.add('hidden');
    this.el.worldMapModal.classList.add('hidden');
    this.el.skillModal.classList.add('hidden');
    this.el.handbookModal.classList.add('hidden');
    this.el.newTavernModal.classList.add('hidden');
    this.el.slotModal.classList.add('hidden');
    this.el.bankModal?.classList.add('hidden');
    this.el.pauseMenuModal.classList.add('hidden');
    this.el.guestListModal.classList.add('hidden');
    this.el.upstairsHud.classList.add('hidden');
    this.el.upstairsWorldLayer.classList.add('hidden');
    this.el.hud.classList.remove('hidden');
    this.el.worldUiLayer.classList.remove('hidden');
    this.rebuildBuildCardsUI();
    this.game?.startNewRun();
  }

  // --- VILÁGTÉRKÉP: ORSZÁG / NEHÉZSÉGVÁLASZTÓ MODÁL (4 VALÓS HELYSZÍN!) ---
  openWorldMap() {
    this.sfx.playPageFlip();
    this.hideTooltip();
    this.el.mainMenu.classList.add('hidden');
    this.el.handbookModal.classList.add('hidden');
    this.el.skillModal.classList.add('hidden');
    this.el.newTavernModal.classList.add('hidden');
    this.el.bankModal?.classList.add('hidden');
    this.el.bankruptcyModal.classList.add('hidden');
    this.el.upstairsHud.classList.add('hidden');
    this.el.upstairsWorldLayer.classList.add('hidden');
    this.el.towerUpgradeDrawer?.classList.add('hidden');
    this.el.hud?.classList.remove('has-tower-drawer');
    this.selectedMapRegionId = this.storage.getRegionId();
    this.el.worldMapModal.classList.remove('hidden');
    this.renderWorldMap();
  }

  renderWorldMap() {
    if (!this.el.worldMapPins) return;
    this.el.worldMapPins.innerHTML = '';

    for (const id of WORLD_REGION_ORDER) {
      const reg = getLocalizedRegion(WORLD_REGIONS[id]);
      const pin = document.createElement('button');
      pin.className = `wm-pin tier-${reg.tierClass}`;
      if (this.selectedMapRegionId === id) pin.classList.add('selected');
      pin.style.left = `${reg.mapPos.x}%`;
      pin.style.top = `${reg.mapPos.y}%`;
      const starsStr = '★'.repeat(reg.stars);
      pin.innerHTML = `
        <span class="wm-pin-dot"></span>
        <span class="wm-pin-card">
          <strong>${reg.name}</strong>
          <small>${starsStr} ${reg.difficultyLabel}</small>
        </span>
      `;
      pin.addEventListener('click', () => {
        this.sfx.playClick();
        this.selectedMapRegionId = id;
        this.renderWorldMap();
      });
      this.el.worldMapPins.appendChild(pin);
    }

    this.renderWorldMapDetail();
  }

  renderWorldMapDetail() {
    const reg = getLocalizedRegion(WORLD_REGIONS[this.selectedMapRegionId] || WORLD_REGIONS.magyarorszag);
    const starsStr = '★'.repeat(reg.stars) + '☆'.repeat(4 - reg.stars);
    const costPct = Math.round((reg.towerCostMult - 1) * 100);
    const hpPct = Math.round((reg.tolMult - 1) * 100);
    const xpPct = Math.round((reg.xpMult - 1) * 100);
    const goldPct = Math.round(((reg.goldRewardMult ?? 1) - 1) * 100);
    const hirnevLossPct = Math.round(((reg.hirnevLossMult ?? 1) - 1) * 100);

    const milestones = this.storage.getRegionMilestoneStatus(reg.id);
    const milestonesHtml = milestones
      .map(
        (m) => `
        <div class="wm-mile-chip ${m.claimed ? 'is-claimed' : ''}">
          <span class="wm-mc-day">${formatMilestoneLabel(m)}</span>
          <strong class="wm-mc-xp">${m.claimed ? t('wm.claimed') : `+${m.xp} XP`}</strong>
        </div>
      `
      )
      .join('');

    this.el.worldMapDetail.innerHTML = `
      <div class="wm-detail-left">
        <div class="wm-detail-top">
          <span class="wm-tier-pill tier-${reg.tierClass}">${starsStr} ${reg.difficultyLabel}</span>
          <h3>${reg.name}</h3>
          <span class="wm-who-stat">${reg.consumptionStat}</span>
        </div>
        <p class="wm-fact-text">${reg.fact}</p>
        <p class="wm-flavor-text">${reg.flavor}</p>
        <div class="wm-mods-row">
          <span class="wm-mod-chip">${t('wm.floors')} <strong>${reg.floorLayoutLabel || ''}</strong></span>
          <span class="wm-mod-chip">${t('wm.startGold')} <strong>${reg.startingGold}g</strong></span>
          <span class="wm-mod-chip">${t('wm.guestHp')} <strong>${hpPct >= 0 ? '+' : ''}${hpPct}%</strong></span>
          <span class="wm-mod-chip">${t('wm.towerCost')} <strong>${costPct > 0 ? `+${costPct}%` : t('wm.base')}</strong></span>
          ${goldPct !== 0 ? `<span class="wm-mod-chip">${t('wm.goldIncome')} <strong>${goldPct > 0 ? '+' : ''}${goldPct}%</strong></span>` : ''}
          ${hirnevLossPct > 0 ? `<span class="wm-mod-chip wm-danger-chip">${t('wm.repLoss')} <strong>+${hirnevLossPct}%</strong></span>` : ''}
          <span class="wm-mod-chip wm-xp-chip">${t('wm.xp')} <strong>${xpPct > 0 ? `+${xpPct}%` : '1.0×'}</strong></span>
          ${reg.extraTaxCollectors ? `<span class="wm-mod-chip wm-danger-chip">${t('wm.earlyTax')}</span>` : ''}
        </div>
        <div class="wm-milestones-bar">
          <span class="wm-mile-title">${t('wm.milestonesTitle')}</span>
          <div class="wm-mile-chips">${milestonesHtml}</div>
        </div>
      </div>
      <div class="wm-detail-right">
        <button id="btn-world-map-confirm" class="iron-btn primary-btn large-btn">
          ${t('wm.openBtn')}
        </button>
        <button id="btn-world-map-handbook" class="iron-btn xp-btn wm-handbook-btn">
          ${t('wm.handbookBtn', { xp: this.storage.getXp() })}
        </button>
      </div>
    `;

    const confirmBtn = document.getElementById('btn-world-map-confirm');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        this.confirmWorldMapRegion(reg.id);
      });
    }
    const hbBtn = document.getElementById('btn-world-map-handbook');
    if (hbBtn) {
      hbBtn.addEventListener('click', () => {
        this.sfx.playPageFlip();
        this.openHandbook({ returnTo: 'worldMap' });
      });
    }
  }

  confirmWorldMapRegion(regionId) {
    this.storage.selectRegion(regionId);
    const reg = this.storage.getRegion();
    this.sfx.playMorningChime();
    this.el.worldMapModal.classList.add('hidden');
    this.el.hud.classList.remove('hidden');
    this.el.worldUiLayer.classList.remove('hidden');
    this.hideSleepOverlay();
    this.rebuildBuildCardsUI();
    this.game?.startNewRun();
    this.refreshMainMenuStats();
    this.refreshHUD();
    this.showBanner(`Új kocsma nyílt: ${reg.name} (${reg.difficultyLabel}) — Állítsd be a tornyokat, majd nyisd az ajtót [E]-vel!`, 'gold');
  }

  goUpstairs(options = {}) {
    this.sfx.ensureContext();
    this.setTutorialStep(null);
    this.hideTooltip();
    this.el.mainMenu.classList.add('hidden');
    this.el.skillModal.classList.add('hidden');
    this.el.handbookModal.classList.add('hidden');
    this.el.newTavernModal.classList.add('hidden');
    this.el.slotModal.classList.add('hidden');
    this.el.bankModal?.classList.add('hidden');
    this.el.pauseMenuModal.classList.add('hidden');
    this.el.guestListModal.classList.add('hidden');
    this.el.hud.classList.add('hidden');
    this.el.worldUiLayer.classList.add('hidden');
    for (const entry of this.guestBarEls.values()) entry.el.remove();
    this.guestBarEls.clear();
    this.game?.enterUpstairsBedroom(options);
  }

  hideSleepOverlay() {
    if (this.sleepTimeout) {
      clearTimeout(this.sleepTimeout);
      this.sleepTimeout = null;
    }
    this.el.sleepTransition.classList.add('hidden');
    this.el.sleepTransition.classList.remove('fade-out', 'sunrise-mode');
    if (this.game && this.game.mode === 'upstairs') {
      const anyModal =
        !this.el.skillModal.classList.contains('hidden') ||
        !this.el.handbookModal.classList.contains('hidden') ||
        !this.el.newTavernModal.classList.contains('hidden') ||
        (this.el.bankModal && !this.el.bankModal.classList.contains('hidden'));
      this.game.setUpstairsModalOpen(anyModal);
    }
  }

  buildShiftAnalyticsHtml(analytics, extras = {}) {
    if (!analytics && !(extras.bankPayout?.interest > 0) && !(extras.milestonesClaimed?.length > 0)) {
      return '';
    }
    const topTowers = analytics?.topTowers || [];
    const leakList = analytics?.leaks || [];
    const totalDmg = analytics?.totalDamage || 0;

    const towersHtml = topTowers.length
      ? topTowers
          .map(
            (t, idx) => `
          <div class="sa-row">
            <span class="sa-rank">#${idx + 1}</span>
            <span class="sa-name">${t.name}</span>
            <span class="sa-meta">${t.served} vendég</span>
            <strong class="sa-val">${t.sharePct}%</strong>
          </div>`
          )
          .join('')
      : '<div class="sa-empty">Még nem volt jelentős torony-forgalom.</div>';

    const leaksHtml = leakList.length
      ? leakList
          .slice(0, 4)
          .map(
            (l) => `
          <div class="sa-row is-leak">
            <span class="sa-name">${l.name}</span>
            <span class="sa-meta">${l.count}× bejutott</span>
            <strong class="sa-val neg">-${l.hirnevLost} Hírnév</strong>
          </div>`
          )
          .join('')
      : '<div class="sa-empty ok">✓ Hibátlan este — egyetlen józan vendég sem jutott a pultig!</div>';

    const pills = [];
    if (extras.bankPayout?.interest > 0) {
      const bp = extras.bankPayout;
      const evLabel = bp.eventTitle ? ` (${bp.eventTitle}!)` : '';
      pills.push(
        `<span class="sa-pill is-bank">🏦 Takarékpénztár kamat: <strong>+${bp.interest}g</strong> (${bp.ratePct}%${evLabel}) • Új egyenleg: ${bp.newBalance}g</span>`
      );
    }
    if (extras.milestonesClaimed?.length > 0) {
      const mTxt = extras.milestonesClaimed.map((m) => `${m.label}: +${m.xp} XP`).join(' • ');
      pills.push(`<span class="sa-pill is-mile">★ Új Ország-mérföldkő! <strong>${mTxt}</strong></span>`);
    }

    return `
      <div class="sa-grid">
        <div class="sa-col">
          <div class="sa-col-title">TOP TORNYOK ${totalDmg > 0 ? `(össz. ${totalDmg} hatás)` : ''}</div>
          ${towersHtml}
        </div>
        <div class="sa-col">
          <div class="sa-col-title">LEGNAGYOBB GOND (BEJUTÓK)</div>
          ${leaksHtml}
        </div>
      </div>
      ${pills.length ? `<div class="sa-bonuses-row">${pills.join('')}</div>` : ''}
    `;
  }

  openBankModal() {
    if (!this.el.bankModal) return;
    this.sfx.playClick();
    this.hideTooltip();
    if (this.game && this.game.mode === 'playing') {
      this._wasPausedBeforeBank = this.game.paused;
      this.game.setPaused(true);
    } else if (this.game && this.game.mode === 'upstairs') {
      this.game.setUpstairsModalOpen(true);
    }
    this.el.bankModal.classList.remove('hidden');
    this.renderBankModal();
    this.refreshHUD();
  }

  closeBankModal() {
    if (!this.el.bankModal || this.el.bankModal.classList.contains('hidden')) return;
    this.el.bankModal.classList.add('hidden');
    if (this.game && this.game.mode === 'playing') {
      if (!this._wasPausedBeforeBank) this.game.setPaused(false);
    } else if (this.game && this.game.mode === 'upstairs') {
      const anyOther =
        !this.el.skillModal.classList.contains('hidden') ||
        !this.el.handbookModal.classList.contains('hidden') ||
        !this.el.newTavernModal.classList.contains('hidden');
      this.game.setUpstairsModalOpen(anyOther);
    }
    this.refreshHUD();
    this.refreshUpstairsUI();
  }

  renderBankModal() {
    if (!this.el.bankModal) return;
    const cash = this.game ? this.game.getAvailableGoldForBank() : 0;
    const vault = this.storage.getBankBalance();
    const streak = this.storage.getBankHoldStreak();
    const curDay =
      this.game && this.game.mode === 'playing'
        ? this.game.currentDay || this.storage.getCurrentDay()
        : this.storage.getCurrentDay();
    const nextMorningDay = curDay + 1;

    const lang = getLanguage();
    if (this.el.bankCashVal) this.el.bankCashVal.textContent = `${cash}g`;
    if (this.el.bankVaultVal) this.el.bankVaultVal.textContent = `${vault}g`;
    if (this.el.bankStreakVal) {
      this.el.bankStreakVal.textContent = lang === 'en' ? `${streak} days` : `${streak} nap`;
    }

    if (this.el.bankTomorrowPreview) {
      const basePct = Math.round(BANK_CONFIG.baseDailyRate * 100);
      if (vault <= 0) {
        this.el.bankTomorrowPreview.innerHTML =
          lang === 'en'
            ? `Strongbox is empty. Deposit any amount of Gold now (even 100%!) — it earns interest after your next night shift (base: <strong>${basePct}%</strong>)!`
            : `A ládikó jelenleg üres. Rakj be most bármennyi Aranyat (akár az összes pénzedet!) — a következő sikeres éjszaka végén automatikusan kamatozik (alap: <strong>${basePct}%</strong>)!`;
      } else {
        const nextStreak = streak + 1;
        const preview = getBankPayoutRate(nextMorningDay, nextStreak, vault);
        const ratePct = Math.round(preview.rate * 100);
        const estInterest = Math.max(1, Math.round(vault * preview.rate));
        const evTitle = preview.event
          ? lang === 'en' ? preview.event.titleEn || preview.event.title : preview.event.title
          : '';
        let missingNote = '';
        if (preview.event && !preview.bonusTriggered) {
          const parts = [];
          if (!preview.balanceOk) {
            parts.push(
              lang === 'en'
                ? `need +${preview.missingGold}g more (min ${preview.event.minBalance}g)`
                : `kell még +${preview.missingGold}g (min. ${preview.event.minBalance}g)`
            );
          }
          if (!preview.holdOk) {
            const needDays = preview.event.minHoldDays - nextStreak;
            parts.push(
              lang === 'en'
                ? `hold ${needDays} more day(s)`
                : `még ${needDays} nap tartás kell`
            );
          }
          missingNote = parts.join(' • ');
        }
        const evTxt = preview.event
          ? preview.bonusTriggered
            ? `<span class="bank-ev-tag ok">★ ${evTitle} (${preview.event.mult}× = ${ratePct}%!)</span>`
            : `<span class="bank-ev-tag warn">${evTitle} (${missingNote})</span>`
          : lang === 'en'
          ? `Base interest: <strong>${ratePct}%</strong>`
          : `Alapkamat: <strong>${ratePct}%</strong>`;
        this.el.bankTomorrowPreview.innerHTML =
          lang === 'en'
            ? `<div>Next interest payout (<strong>Day ${nextMorningDay} morning</strong>): ${evTxt}</div>
               <div class="bank-preview-gain">Expected payout: <strong>+${estInterest}g</strong> → new balance: <strong>${vault + estInterest}g</strong></div>`
            : `<div>Következő kamatfizetés (<strong>${nextMorningDay}. nap reggelén</strong>): ${evTxt}</div>
               <div class="bank-preview-gain">Várható jóváírás: <strong>+${estInterest}g</strong> → új ládikó-egyenleg: <strong>${vault + estInterest}g</strong></div>`;
      }
    }

    // Befizetés működik ESTE az Emeleti hálószobában ÉS lent a kocsmában is!
    const depBtns = this.el.bankModal.querySelectorAll('[data-bank-dep]');
    for (const btn of depBtns) {
      const val = btn.dataset.bankDep;
      const amt = val === 'all' ? cash : Number(val);
      btn.disabled = cash <= 0 || amt <= 0 || cash < (val === 'all' ? 1 : amt);
    }
    if (this.el.bankCustomInput) {
      this.el.bankCustomInput.disabled = cash <= 0;
      this.el.bankCustomInput.max = String(cash);
    }
    if (this.el.btnBankCustomDep) this.el.btnBankCustomDep.disabled = cash <= 0;

    // Kizárólag egyben (all-or-nothing) vehető ki a ládikóból!
    if (this.el.btnBankWdAll) {
      this.el.btnBankWdAll.disabled = vault <= 0;
      this.el.btnBankWdAll.textContent = t('bank.wdAll', { amount: vault });
    }

    if (this.el.bankScheduleList) {
      const upcoming = getUpcomingBankSchedule(curDay);
      this.el.bankScheduleList.innerHTML = upcoming
        .map((item) => {
          const ev = item.event;
          const ratePct = Math.round(item.rate * 100);
          const daysAway = Math.max(1, item.targetDay - curDay);
          const projectedStreak = vault > 0 ? streak + daysAway : daysAway;
          const minHold = ev ? ev.minHoldDays : 1;
          const minBal = ev ? ev.minBalance || 0 : 0;
          const holdOk = vault > 0 && projectedStreak >= minHold;
          const balOk = vault >= minBal;
          const willQualify = vault > 0 && holdOk && balOk;
          const statusCls = willQualify ? 'ok' : vault > 0 ? 'warn' : 'idle';
          const badgeTxt = ev ? `${ev.mult}× (${ratePct}%)` : `${ratePct}%`;
          const titleTxt = ev
            ? lang === 'en' ? ev.titleEn || ev.title : ev.title
            : lang === 'en' ? 'Tomorrow Base Interest' : 'Holnapi alapkamat';
          const descTxt = ev
            ? lang === 'en' ? ev.descEn || ev.desc : ev.desc
            : lang === 'en'
            ? 'Automatically credited every morning after a survived night.'
            : 'Minden sikeres éjszaka után reggel automatikusan jóváíródik a ládikó egyenlegére.';

          const reqChipsHtml = ev
            ? `<div class="bank-ev-reqs">
                <span class="bank-req-chip ${balOk ? 'ok' : 'need'}">💰 ${vault}g / ${minBal}g${balOk ? ' ✓' : ''}</span>
                <span class="bank-req-chip ${holdOk ? 'ok' : 'need'}">🔒 ${minHold} ${lang === 'en' ? 'd' : 'nap'}${holdOk ? ' ✓' : ''}</span>
              </div>`
            : '';

          let statusTxt = '';
          if (ev) {
            if (willQualify) {
              statusTxt = lang === 'en'
                ? '✓ Qualified! Keep it locked until that morning!'
                : '✓ Jogosult vagy rá! Hagyd bent addig!';
            } else if (!balOk) {
              const miss = minBal - vault;
              statusTxt = lang === 'en'
                ? `Deposit +${miss}g more to unlock ${ev.mult}×!`
                : `Rakj be még +${miss}g-t a ${ev.mult}× kamatért!`;
            } else {
              statusTxt = lang === 'en'
                ? `Hold for ${minHold} days without withdrawing!`
                : `Tartsd bent ${minHold} napig kivétel nélkül!`;
            }
          } else {
            statusTxt = vault > 0
              ? lang === 'en' ? '✓ Paid automatically next morning!' : '✓ Holnap reggel automatikusan jóváíródik!'
              : lang === 'en' ? 'Deposit Gold to start earning!' : 'Tegyél be Aranyat a kamatért!';
          }

          return `
            <div class="bank-ev-card ${willQualify ? 'is-ready' : ''}">
              <div class="bank-ev-head">
                <span class="bank-ev-day">${lang === 'en' ? `DAY ${item.targetDay} MORNING` : `${item.targetDay}. NAP REGGEL`}</span>
                <strong class="bank-ev-rate">${badgeTxt}</strong>
              </div>
              <div class="bank-ev-title">${titleTxt}</div>
              <div class="bank-ev-desc">${descTxt}</div>
              ${reqChipsHtml}
              <div class="bank-ev-status ${statusCls}">${statusTxt}</div>
            </div>
          `;
        })
        .join('');
    }
  }

  renderShiftForecast() {
    const bar = this.el.shiftForecastBar;
    if (!bar || !this.game) return;
    const spec = this.game.shiftSpec;
    if (!spec || !spec.counts) {
      bar.innerHTML = '';
      bar.dataset.forecastSig = '';
      return;
    }

    const entries = Object.entries(spec.counts)
      .filter(([, cnt]) => cnt > 0)
      .sort((a, b) => {
        if (a[0] === 'boss') return -1;
        if (b[0] === 'boss') return 1;
        return b[1] - a[1];
      });

    const sigParts = entries.map(([id, cnt]) => {
      const disc = this.storage.isGuestDiscovered(id) ? 1 : 0;
      const weak = this.storage.isWeaknessDiscovered(id) ? 1 : 0;
      const adapt = this.storage.getGuestBeerAdaptation(id).resistPct;
      return `${id}:${cnt}:${disc}:${weak}:${adapt}`;
    });
    const sig = `${spec.dayNum}|${sigParts.join(',')}`;
    if (bar.dataset.forecastSig === sig) return;
    bar.dataset.forecastSig = sig;

    bar.innerHTML = '';
    let unknownTotal = 0;

    for (const [id, cnt] of entries) {
      const gSpec = GUEST_TYPES[id];
      if (!gSpec) continue;
      const discovered = this.storage.isGuestDiscovered(id);
      if (!discovered) {
        unknownTotal += cnt;
        continue;
      }
      const weakKnown = this.storage.isWeaknessDiscovered(id);
      const adapt = this.storage.getGuestBeerAdaptation(id);
      const chip = document.createElement('span');
      chip.className = `sf-chip${id === 'boss' ? ' is-boss' : ''}`;
      const adaptTag = adapt.resistPct > 0 ? `<em class="sf-adapt">🍺-${adapt.resistPct}%</em>` : '';
      chip.innerHTML = `<span>${gSpec.name}</span><strong>×${cnt}</strong>${adaptTag}`;
      chip.addEventListener('mouseenter', (e) => {
        const wDrink = DRINK_TYPES[gSpec.weakness]?.name || gSpec.weakness;
        const rDrink = gSpec.resistDrink ? DRINK_TYPES[gSpec.resistDrink]?.name || gSpec.resistDrink : null;
        const lines = [
          `Ma várható: <strong>${cnt} vendég</strong> • Hírnév-büntetés: <strong>-${gSpec.hirnevDamage || 4}</strong>`,
          weakKnown
            ? `Gyengeség: <strong style="color:#ffd866">${wDrink} (átlépi a kék pajzsot, normál hatásfokkal!)</strong>`
            : `Gyengeség: <strong>?</strong> (Rendelésfelvevő pulttal fedd fel!)`,
        ];
        if (rDrink) {
          lines.push(`Ellenállás: <strong style="color:#ff9b85">${rDrink} (-75%, pajzstörés után -55%)</strong>`);
        }
        if (adapt.resistPct > 0) {
          lines.push(`Sör-megszokás: <strong style="color:#f5b041">-${adapt.resistPct}% Sör</strong> (${adapt.daysSeen} napja jár ide)`);
        }
        this.showTooltip(e.clientX, e.clientY, `Esti előrejelzés: ${gSpec.name}`, lines.join('<br/>'));
      });
      chip.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      chip.addEventListener('mouseleave', () => this.hideTooltip());
      bar.appendChild(chip);
    }

    if (unknownTotal > 0) {
      const unk = document.createElement('span');
      unk.className = 'sf-chip is-unknown';
      unk.innerHTML = `<span>? Ismeretlen</span><strong>×${unknownTotal}</strong>`;
      unk.addEventListener('mouseenter', (e) => {
        this.showTooltip(
          e.clientX,
          e.clientY,
          'Ismeretlen vendégek az esti műszakban',
          `Ma este <strong>${unknownTotal}</strong> olyan vendég is érkezik, akivel még nem találkoztál! Amint belépnek a kocsmába, bekerülnek a Vendéglistába.`
        );
      });
      unk.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      unk.addEventListener('mouseleave', () => this.hideTooltip());
      bar.appendChild(unk);
    }
  }

  showUpstairsBedroom(info = {}) {
    const {
      fromDayEnd = false,
      survived = false,
      day = 1,
      nextDay = this.storage.getCurrentDay(),
      served = 0,
      hirnevEarned = 0,
      perfect = false,
      clockStr = '04:00',
      bankPayout = null,
      milestonesClaimed = [],
      shiftAnalytics = null,
    } = info;

    // Lenti HUD és vendég-sávok biztos elrejtése (akkor is, ha a game.endDay hívta meg!)
    this.setTutorialStep(null);
    this.hideTooltip();
    this.el.hud.classList.add('hidden');
    this.el.worldUiLayer.classList.add('hidden');
    this.el.towerUpgradeDrawer?.classList.add('hidden');
    this.el.hud?.classList.remove('has-tower-drawer');
    this.el.pauseMenuModal.classList.add('hidden');
    this.el.guestListModal.classList.add('hidden');
    this.el.slotModal.classList.add('hidden');
    this.el.bankModal?.classList.add('hidden');
    this.el.newTavernModal.classList.add('hidden');
    this.el.mainMenu.classList.add('hidden');
    this.el.skillModal.classList.add('hidden');
    this.el.handbookModal.classList.add('hidden');
    for (const entry of this.guestBarEls.values()) entry.el.remove();
    this.guestBarEls.clear();
    this.el.floatingTextLayer.innerHTML = '';

    this.el.upstairsHud.classList.remove('hidden');
    this.el.upstairsWorldLayer.classList.remove('hidden');
    this.refreshUpstairsUI();
    this.refreshMainMenuStats();

    if (fromDayEnd) {
      this.hideSleepOverlay();
      this.el.sleepStats.classList.remove('hidden');
      this.el.sleepServed.textContent = `${served}`;

      if (survived) {
        this.el.sleepHirnevLabel.textContent = 'Szerzett Hírnév';
        this.el.sleepHirnev.textContent = `+${hirnevEarned}`;
        this.el.sleepHirnev.classList.remove('stat-penalty');
        this.el.sleepThirdLabel.textContent = 'Záróra';
        this.el.sleepClock.textContent = clockStr;
        this.el.sleepClock.classList.remove('stat-penalty');

        this.el.sleepBadge.textContent = perfect
          ? `${day}. NAP HIBÁTLANUL TELJESÍTVE!`
          : `${day}. NAP TELJESÍTVE!`;
        const xpTxt = info.xpEarned ? ` (+${info.xpEarned} Tapasztalat!)` : '';
        this.el.sleepTitle.textContent = `04:00 — Záróra!${xpTxt}`;
        this.el.sleepSubtitle.textContent = `A kocsmád tovább halad a(z) ${nextDay}. napra! Sétálj a Parafatablához [E], vagy kattints a bezáráshoz!`;
      } else {
        this.el.sleepHirnevLabel.textContent = 'Szerzett Hírnév';
        this.el.sleepHirnev.textContent = `+${hirnevEarned}`;
        this.el.sleepHirnev.classList.remove('stat-penalty');
        this.el.sleepThirdLabel.textContent = 'Záróra';
        this.el.sleepClock.textContent = clockStr;
        this.el.sleepClock.classList.remove('stat-penalty');

        this.el.sleepBadge.textContent = `A(Z) ${day}. NAP VÉGET ÉRT`;
        this.el.sleepTitle.textContent = 'Pihenés az emeleti hálószobában';
        this.el.sleepSubtitle.textContent = `Készülj fel a(z) ${nextDay}. napra!`;
      }

      const analyticsHtml = this.buildShiftAnalyticsHtml(shiftAnalytics, { bankPayout, milestonesClaimed });
      if (this.el.sleepAnalytics) {
        if (analyticsHtml) {
          this.el.sleepAnalytics.innerHTML = analyticsHtml;
          this.el.sleepAnalytics.classList.remove('hidden');
        } else {
          this.el.sleepAnalytics.innerHTML = '';
          this.el.sleepAnalytics.classList.add('hidden');
        }
      }

      this.el.sleepTransition.classList.remove('hidden', 'fade-out', 'sunrise-mode');
      const holdMs = analyticsHtml ? 5200 : 2400;
      this.sleepTimeout = setTimeout(() => {
        this.el.sleepTransition.classList.add('fade-out');
        this.sleepTimeout = setTimeout(() => {
          this.hideSleepOverlay();
        }, 420);
      }, holdMs);
    }
  }

  sleepAndStartNextDay() {
    const nextDay = this.storage.getCurrentDay();
    this.hideSleepOverlay();
    this.el.bankModal?.classList.add('hidden');
    this.game?.setUpstairsModalOpen(true);
    this.el.sleepStats.classList.add('hidden');
    if (this.el.sleepAnalytics) this.el.sleepAnalytics.classList.add('hidden');
    this.el.sleepBadge.textContent = 'Zzz... ☀';
    this.el.sleepTitle.textContent = `Virrad a(z) ${nextDay}. NAP!`;
    this.el.sleepSubtitle.textContent = '18:00 — Újra kinyit édesapád kocsmája minden új felújítással!';
    this.el.sleepTransition.classList.remove('hidden', 'fade-out');
    this.el.sleepTransition.classList.add('sunrise-mode');
    this.sleepTimeout = setTimeout(() => {
      this.startNextDay();
    }, 1050);
  }

  refreshUpstairsUI() {
    const day = this.storage.getCurrentDay();
    const reg = getLocalizedRegion(this.storage.getRegion());
    const lang = getLanguage();
    this.el.upHirnev.textContent = `${this.storage.getHirnev()}`;
    if (this.el.upXp) this.el.upXp.textContent = `${this.storage.getXp()}`;
    const vaultBal = this.storage.getBankBalance();
    if (this.el.upBankVal) this.el.upBankVal.textContent = `${vaultBal}g`;
    if (this.el.upChestTitle) {
      this.el.upChestTitle.textContent =
        lang === 'en' ? `Strongbox (${vaultBal}g)` : `Pénzes Ládikó (${vaultBal}g)`;
    }
    this.el.upDayLabel.textContent =
      lang === 'en'
        ? `${reg.shortName.toUpperCase()} • BEFORE DAY ${day}`
        : `${reg.shortName.toUpperCase()} • ${day}. NAP ELŐTT`;
    this.el.upBedTitle.textContent = `Alvás → ${day}. nap (18:00)`;
    this.el.upBoardDot.classList.toggle('hidden', !this.storage.hasAnyAffordableCorkboardSkill());
    this.el.upHandbookDot.classList.toggle('hidden', !this.storage.hasAnyAffordableHandbookSkill());
    this.renderActiveBuffs();
  }

  // Aktív Bronz / Ezüst / Örökös Arany Jackpot buffok kompakt ikon-sávja a HUD-on és az emeleten!
  renderActiveBuffs() {
    const entries = this.storage.getActiveBuffEntries();
    for (const container of [this.el.hudBuffsStrip, this.el.upBuffsStrip]) {
      if (!container) continue;
      container.innerHTML = '';
      for (const { buff, count } of entries) {
        const badge = document.createElement('div');
        badge.className = `buff-chip tier-${buff.tier}`;
        badge.innerHTML = `
          <span class="buff-chip-ico">${getSvgIcon(buff.symbol)}</span>
          <span class="buff-chip-lbl">${buff.shortName}</span>
          ${count > 1 ? `<span class="buff-chip-stack">×${count}</span>` : ''}
        `;
        badge.addEventListener('mouseenter', (e) => {
          const stackTxt = count > 1 ? ` (×${count} halmozva)` : '';
          const permTxt = buff.permanent
            ? '<br/><span style="color:#ffe075">★ ÖRÖKÖS áldás — megmarad „Új kocsma nyitása” után is!</span>'
            : '<br/><span style="color:#c8b699">Aktív a jelenlegi kocsmában.</span>';
          this.showTooltip(e.clientX, e.clientY, `${buff.name}${stackTxt}`, `${buff.description}${permTxt}`);
        });
        badge.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
        badge.addEventListener('mouseleave', () => this.hideTooltip());
        container.appendChild(badge);
      }
    }
  }

  // --- ÖNKÉNTES „ÚJ KOCSMA NYITÁSA” (PRESTIGE / KOCSMA LECSERÉLÉS) ---
  openNewTavernModal() {
    this.sfx.playClick();
    if (this.game && this.game.mode === 'upstairs') {
      this.game.setUpstairsModalOpen(true);
    }
    this.el.newTavernModal.classList.remove('hidden');
  }

  closeNewTavernModal() {
    this.el.newTavernModal.classList.add('hidden');
    if (this.game && this.game.mode === 'upstairs') {
      const anyOther =
        !this.el.skillModal.classList.contains('hidden') ||
        !this.el.handbookModal.classList.contains('hidden');
      this.game.setUpstairsModalOpen(anyOther);
    }
  }

  confirmNewTavern() {
    this.sfx.playPageFlip();
    this.el.newTavernModal.classList.add('hidden');
    this.el.skillModal.classList.add('hidden');
    this.hideSleepOverlay();
    // Teljes reset + Tapasztalat (XP) költésének megnyitása az 1. Nap előtt!
    this.storage.openNewTavern();
    this.rebuildBuildCardsUI();
    this.refreshMainMenuStats();
    this.refreshUpstairsUI();
    this.openHandbook();
    this.showBanner('Minden Parafatabla skill és Hírnév nullázva — most költsd el a Tapasztalatodat!', 'gold');
  }

  // Új kocsma előkészítésének folytatása: a Tapasztalat elköltése után megnyitja a Világtérképet vagy közvetlenül elindítja az 1. Napot!
  launchPreparedNewTavern(options = {}) {
    const { fromLegacy = false } = options || {};
    this.el.handbookModal.classList.add('hidden');
    this.el.bankruptcyModal.classList.add('hidden');
    this.el.legacyCinematicModal?.classList.add('hidden');
    this.el.skillModal.classList.add('hidden');
    this.el.mainMenu.classList.add('hidden');
    this.el.upstairsHud.classList.add('hidden');
    this.el.upstairsWorldLayer.classList.add('hidden');
    if (this.storage.needsRegionPick()) {
      this.openWorldMap();
      return;
    }
    this.sfx.playMorningChime();
    this.el.hud.classList.remove('hidden');
    this.el.worldUiLayer.classList.remove('hidden');
    this.hideSleepOverlay();
    this.game?.startNewRun({ silentBanner: fromLegacy });
    this.rebuildBuildCardsUI();
    this.refreshMainMenuStats();
    this.refreshHUD();
    if (!fromLegacy) {
      this.showBanner('Új kocsma nyílt az 1. Naptól — jó munkát, Kocsmáros!', 'gold');
    }
  }

  // --- CSŐD (0 VAGY ALATTA HÍRNÉV) — KÖTELEZŐ ÚJRAKEZDÉS MODÁL (VAGY TUTORIAL ÖRÖKSÉG SZINEMATIC!) ---
  showBankruptcyModal(info = {}) {
    const {
      day = 1,
      clockStr = '00:00',
      served = 0,
      lastGuestName = 'Józan vendég',
      lastLoss = 0,
      xpEarned = 0,
      totalXp = 0,
      shiftAnalytics = null,
      isTutorialLegacy = false,
    } = info;
    this.hideTooltip();
    this.hideSleepOverlay();
    this.setTutorialStep(null);
    this.el.hud.classList.add('hidden');
    this.el.worldUiLayer.classList.add('hidden');
    this.el.towerUpgradeDrawer?.classList.add('hidden');
    this.el.hud?.classList.remove('has-tower-drawer');
    this.el.upstairsHud.classList.add('hidden');
    this.el.upstairsWorldLayer.classList.add('hidden');
    this.el.slotModal.classList.add('hidden');
    this.el.bankModal?.classList.add('hidden');
    this.el.pauseMenuModal.classList.add('hidden');
    this.el.guestListModal.classList.add('hidden');

    if (isTutorialLegacy && this.el.legacyCinematicModal) {
      this.openLegacyCinematic(info);
      this.refreshMainMenuStats();
      return;
    }

    this.el.bankruptBadge.textContent = `${day}. NAP (${clockStr}) — HÍRNÉV ELFOGYOTT!`;
    const xpNote = xpEarned > 0 ? ` (+${xpEarned} vigasz Tapasztalat!)` : '';
    this.el.bankruptDesc.textContent = `A(z) ${lastGuestName} (-${lastLoss} Hírnév) betette a kaput! Minden Parafatabla skill és Hírnév nullázódott — most költsd el a(z) ${totalXp} Tapasztalatodat a Kézikönyvben${xpNote}, és nyiss új kocsmát az 1. Naptól!`;
    this.el.bankruptDay.textContent = `${day}. nap`;
    this.el.bankruptServed.textContent = `${served}`;
    this.el.bankruptNewHirnev.textContent = `${totalXp} XP`;

    if (this.el.bankruptAnalytics) {
      const aHtml = this.buildShiftAnalyticsHtml(shiftAnalytics);
      if (aHtml) {
        this.el.bankruptAnalytics.innerHTML = aHtml;
        this.el.bankruptAnalytics.classList.remove('hidden');
      } else {
        this.el.bankruptAnalytics.innerHTML = '';
        this.el.bankruptAnalytics.classList.add('hidden');
      }
    }

    this.el.bankruptcyModal.classList.remove('hidden');
    this.refreshMainMenuStats();
  }

  restartFromBankruptcy() {
    this.sfx.playPageFlip();
    this.el.bankruptcyModal.classList.add('hidden');
    this.el.mainMenu.classList.add('hidden');
    this.rebuildBuildCardsUI();
    this.refreshMainMenuStats();
    // Megnyitja a Kézikönyvet Tapasztalat-költő módban az 1. Nap indulása előtt!
    this.openHandbook();
  }

  returnToMenuFromBankruptcy() {
    this.sfx.playClick();
    this.el.bankruptcyModal.classList.add('hidden');
    this.game?.returnToMainMenu();
    this.el.mainMenu.classList.remove('hidden');
    this.refreshMainMenuStats();
  }

  // --- TUTORIAL ÖRÖKSÉG SZINEMATIC (MEGÖREGEDÉS → ELMÚLÁS → HAGYATÉK A GYEREKNEK + 5 XP) ---
  getLegacyCinematicSceneSvg(sceneIdx) {
    if (sceneIdx === 0) {
      // I. Az öreg kocsmáros megöregszik a hosszú évek alatt (ősz szakáll, fáradt tartás, alkonyi gyertyafény)
      return `<svg viewBox="0 0 860 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="c0bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#221512"/>
            <stop offset="55%" stop-color="#3a2316"/>
            <stop offset="100%" stop-color="#1c110a"/>
          </linearGradient>
          <radialGradient id="c0glow" cx="62%" cy="48%" r="42%">
            <stop offset="0%" stop-color="#ffaa44" stop-opacity="0.48"/>
            <stop offset="65%" stop-color="#b85d19" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="#1c110a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="860" height="360" fill="url(#c0bg)"/>
        <!-- Fagerendák és kőfal -->
        <g stroke="#2a190e" stroke-width="4" opacity="0.55">
          <line x1="0" y1="54" x2="860" y2="54"/>
          <line x1="120" y1="0" x2="120" y2="360"/>
          <line x1="740" y1="0" x2="740" y2="360"/>
        </g>
        <!-- Íves alkonyi ablak hulló őszi levelekkel (idő múlása) -->
        <path d="M165 215 V115 C165 65 255 65 255 115 V215 Z" fill="#2c2438" stroke="#5c3a1d" stroke-width="7"/>
        <path d="M165 215 V155 L255 155 V215 Z" fill="#5e3729" opacity="0.55"/>
        <circle cx="210" cy="128" r="24" fill="#d9894c" opacity="0.65"/>
        <line x1="210" y1="74" x2="210" y2="215" stroke="#472a14" stroke-width="5"/>
        <line x1="165" y1="150" x2="255" y2="150" stroke="#472a14" stroke-width="5"/>
        <!-- Hulló őszi levelek -->
        <ellipse cx="192" cy="112" rx="6" ry="3" transform="rotate(-25 192 112)" fill="#d97528"/>
        <ellipse cx="232" cy="142" rx="5.5" ry="2.8" transform="rotate(28 232 142)" fill="#c9581e"/>
        <ellipse cx="186" cy="178" rx="6" ry="3" transform="rotate(-18 186 178)" fill="#e09434"/>
        <!-- Homokóra a polcon (az évek múlása) -->
        <rect x="615" y="128" width="110" height="10" rx="3" fill="#543218"/>
        <path d="M648 80 H686 L671 104 L686 128 H648 L663 104 Z" fill="#8fa8b8" fill-opacity="0.32" stroke="#d9b26f" stroke-width="2.5"/>
        <polygon points="656,125 678,125 667,108" fill="#e5bd67"/>
        <polygon points="663,92 671,92 667,99" fill="#e5bd67"/>
        <!-- Gyertyafény ragyogás -->
        <rect width="860" height="360" fill="url(#c0glow)"/>
        <!-- Öreg, ősz szakállú Kocsmáros kissé megfáradtan a pult mögött -->
        <g transform="translate(365 72)">
          <!-- Vállak és bőrkötény -->
          <path d="M18 182 C24 128 54 114 95 114 C136 114 166 128 172 182 Z" fill="#c7b59a" stroke="#362010" stroke-width="3.5"/>
          <path d="M44 118 H146 V186 H44 Z" fill="#6b3e1e" stroke="#2c1608" stroke-width="3.2"/>
          <rect x="52" y="124" width="12" height="10" rx="2" fill="#9ea6b2"/>
          <rect x="126" y="124" width="12" height="10" rx="2" fill="#9ea6b2"/>
          <!-- Megfáradt fej & ráncok -->
          <circle cx="95" cy="74" r="37" fill="#d9a682" stroke="#472816" stroke-width="3.2"/>
          <!-- Ezüst-fehér megőszült oldalsó haj és hosszú ősz szakáll -->
          <path d="M58 68 C58 56 64 50 70 50 C66 58 66 68 68 76 Z" fill="#dce2e8"/>
          <path d="M132 68 C132 56 126 50 120 50 C124 58 124 68 122 76 Z" fill="#dce2e8"/>
          <path d="M60 80 C62 114 78 134 95 138 C112 134 128 114 130 80 C120 88 108 86 95 86 C82 86 70 88 60 80 Z" fill="#dfe4ea" stroke="#7c8591" stroke-width="2.6"/>
          <!-- Ősz bajusz és szelíd, fáradt szemek -->
          <path d="M74 88 C82 82 90 84 95 89 C100 84 108 82 116 88" stroke="#eef2f6" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M74 68 Q82 73 89 69" stroke="#4a3122" stroke-width="3" stroke-linecap="round"/>
          <path d="M101 69 Q108 73 116 68" stroke="#4a3122" stroke-width="3" stroke-linecap="round"/>
          <path d="M72 58 Q82 54 90 59" stroke="#cfd6de" stroke-width="3.8" stroke-linecap="round"/>
          <path d="M100 59 Q108 54 118 58" stroke="#cfd6de" stroke-width="3.8" stroke-linecap="round"/>
          <path d="M84 48 Q95 45 106 48" stroke="#a87654" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
          <ellipse cx="95" cy="78" rx="7" ry="5" fill="#c78a65"/>
        </g>
        <!-- Öreg tölgyfa söntéspult elöl -->
        <rect x="60" y="246" width="740" height="114" fill="#4f2d14" stroke="#221006" stroke-width="4"/>
        <rect x="44" y="236" width="772" height="22" rx="4" fill="#7d4a22" stroke="#221006" stroke-width="3.5"/>
        <!-- Csorba söröskorsó és leégett gyertya a pulton -->
        <rect x="530" y="190" width="38" height="46" rx="4" fill="#b57121" stroke="#361c08" stroke-width="3"/>
        <path d="M568 200 H579 A7 7 0 0 1 579 222 H568" stroke="#b57121" stroke-width="5" stroke-linecap="round"/>
        <rect x="612" y="210" width="16" height="26" rx="2" fill="#efe2c4" stroke="#6b4e2a" stroke-width="2"/>
        <path d="M620 189 C626 198 626 204 620 210 C614 204 614 198 620 189 Z" fill="#ffcf4a"/>
      </svg>`;
    }

    if (sceneIdx === 1) {
      // II. Békés búcsú: kialvó gyertya, letett korsó és bőrkötény, csillagos éjszaka
      return `<svg viewBox="0 0 860 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="c1bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0e1326"/>
            <stop offset="55%" stop-color="#1e1b2e"/>
            <stop offset="100%" stop-color="#140e0a"/>
          </linearGradient>
          <radialGradient id="c1halo" cx="50%" cy="46%" r="36%">
            <stop offset="0%" stop-color="#ffe082" stop-opacity="0.34"/>
            <stop offset="60%" stop-color="#a864ff" stop-opacity="0.12"/>
            <stop offset="100%" stop-color="#0e1326" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="860" height="360" fill="url(#c1bg)"/>
        <!-- Csillagos éjszakai ablak holdsugárral -->
        <path d="M345 220 V90 C345 36 515 36 515 90 V220 Z" fill="#172342" stroke="#47301b" stroke-width="8"/>
        <circle cx="458" cy="96" r="24" fill="#f7ecc3"/>
        <circle cx="468" cy="90" r="20" fill="#172342"/>
        <g fill="#fff4c4">
          <circle cx="382" cy="82" r="2.5"/><circle cx="408" cy="112" r="2"/><circle cx="485" cy="136" r="2.2"/>
          <circle cx="375" cy="142" r="1.8"/><circle cx="426" cy="74" r="1.8"/>
        </g>
        <!-- Lágy holdsugár és felfelé szálló arany emlék-szikrák -->
        <polygon points="355,155 505,155 610,340 250,340" fill="#d4e4ff" opacity="0.06"/>
        <rect width="860" height="360" fill="url(#c1halo)"/>
        <g fill="#ffe082" opacity="0.82">
          <circle cx="415" cy="164" r="3"/><circle cx="445" cy="138" r="2.5"/><circle cx="430" cy="112" r="2"/>
          <circle cx="395" cy="192" r="2.2"/><circle cx="468" cy="176" r="2.6"/><circle cx="432" cy="186" r="3.5"/>
        </g>
        <!-- Pult, rajta szépen összehajtott bőrkötény, letett korsó, kulcs és kialvó gyertyafüst -->
        <rect x="70" y="248" width="720" height="112" fill="#3b2312" stroke="#180d05" stroke-width="4"/>
        <rect x="52" y="236" width="756" height="22" rx="4" fill="#633b1d" stroke="#180d05" stroke-width="3.5"/>
        <!-- Összehajtott bőrkötény -->
        <rect x="275" y="212" width="128" height="24" rx="5" fill="#7c4722" stroke="#2c1608" stroke-width="2.8"/>
        <rect x="285" y="200" width="108" height="16" rx="4" fill="#8f552b" stroke="#2c1608" stroke-width="2.4"/>
        <!-- Letett utolsó söröskorsó -->
        <rect x="430" y="182" width="44" height="54" rx="5" fill="#c98024" stroke="#2c1506" stroke-width="3"/>
        <rect x="430" y="194" width="44" height="6" fill="#4f5663"/>
        <rect x="430" y="220" width="44" height="6" fill="#4f5663"/>
        <path d="M474 195 H488 A9 9 0 0 1 488 220 H474" stroke="#c98024" stroke-width="5.5" stroke-linecap="round"/>
        <!-- Gyertyacsonk békés füstcsíkkal -->
        <rect x="536" y="216" width="18" height="20" rx="2" fill="#e6d6b5" stroke="#5e4424" stroke-width="2"/>
        <path d="M545 210 Q554 192 542 175 Q532 158 548 140" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round" opacity="0.55" fill="none"/>
        <!-- Arany kocsma-kulcs a pulton -->
        <circle cx="340" cy="230" r="10" fill="#ffd447" stroke="#5c3105" stroke-width="2.4"/>
        <circle cx="340" cy="230" r="4" fill="#3b2312"/>
        <path d="M350 230 H388 M374 230 V238 M383 230 V237" stroke="#ffd447" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
    }

    if (sceneIdx === 2) {
      // III. A hagyaték átadása: napfelkelte, az öreg kocsmáros fénylő emléke átadja a kulcsot & Kézikönyvet a fiatal gyerekének!
      return `<svg viewBox="0 0 860 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="c2bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#3b2212"/>
            <stop offset="50%" stop-color="#6b3e1b"/>
            <stop offset="100%" stop-color="#2b170b"/>
          </linearGradient>
          <radialGradient id="c2sun" cx="50%" cy="22%" r="65%">
            <stop offset="0%" stop-color="#ffe794" stop-opacity="0.62"/>
            <stop offset="55%" stop-color="#f2a63b" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#2b170b" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="860" height="360" fill="url(#c2bg)"/>
        <rect width="860" height="360" fill="url(#c2sun)"/>
        <!-- Reggeli napsugarak -->
        <polygon points="430,0 240,360 350,360" fill="#fff0b3" opacity="0.09"/>
        <polygon points="430,0 510,360 640,360" fill="#fff0b3" opacity="0.09"/>
        <!-- Bal oldalon: az öreg kocsmáros meleg, áttetsző arany emlékképe -->
        <g transform="translate(150 74)" opacity="0.62">
          <path d="M22 195 C28 136 56 122 92 122 C128 122 156 136 162 195 Z" fill="#d9b06c" stroke="#ffe599" stroke-width="2.5"/>
          <circle cx="92" cy="78" r="35" fill="#f0cfa0" stroke="#ffe599" stroke-width="2.5"/>
          <path d="M60 84 C64 114 78 130 92 134 C106 130 120 114 124 84 Z" fill="#fff5de"/>
          <path d="M76 74 Q83 70 90 74 M98 74 Q105 70 112 74" stroke="#7d4a1e" stroke-width="2.6" stroke-linecap="round"/>
          <!-- Felé nyújtott kéz -->
          <path d="M148 150 L226 138" stroke="#f5d9a8" stroke-width="18" stroke-linecap="round"/>
        </g>
        <!-- Középen: ragyogó Kézikönyv + arany kocsma-kulcs -->
        <g transform="translate(362 150)">
          <circle cx="68" cy="48" r="56" fill="#ffd95e" opacity="0.22"/>
          <rect x="26" y="18" width="84" height="64" rx="8" fill="#7c4722" stroke="#ffd966" stroke-width="3.2"/>
          <rect x="34" y="26" width="68" height="48" rx="4" fill="#9c5c2e" stroke="#4a2810" stroke-width="2"/>
          <polygon points="68,33 74,45 87,47 77,56 80,69 68,62 56,69 59,56 49,47 62,45" fill="#ffe066" stroke="#5c3105" stroke-width="1.6"/>
          <!-- Kulcs a könyv tetején -->
          <circle cx="52" cy="4" r="10" fill="#ffe066" stroke="#5c3105" stroke-width="2.5"/>
          <path d="M62 4 H98 M84 4 V13 M93 4 V11" stroke="#ffe066" stroke-width="4.2" stroke-linecap="round"/>
        </g>
        <!-- Jobb oldalon: az elszánt, fiatal örökös (gyereke) friss bőrkötényben, korsóval -->
        <g transform="translate(525 68)">
          <path d="M18 205 C24 140 54 124 95 124 C136 124 166 140 172 205 Z" fill="#f3e6ca" stroke="#361c0a" stroke-width="3.5"/>
          <path d="M44 128 H146 V206 H44 Z" fill="#8c5024" stroke="#2c1608" stroke-width="3.2"/>
          <rect x="52" y="135" width="12" height="10" rx="2" fill="#ffd447"/>
          <rect x="126" y="135" width="12" height="10" rx="2" fill="#ffd447"/>
          <circle cx="95" cy="78" r="35" fill="#efb98b" stroke="#472612" stroke-width="3.2"/>
          <!-- Fiatal barna haj -->
          <path d="M58 72 C58 42 78 34 96 34 C118 34 134 46 133 72 C122 58 106 54 92 56 C78 58 66 64 58 72 Z" fill="#54321a" stroke="#261409" stroke-width="2.6"/>
          <!-- Csillogó, elszánt szemek & mosoly -->
          <circle cx="82" cy="76" r="3.6" fill="#21140c"/><circle cx="108" cy="76" r="3.6" fill="#21140c"/>
          <circle cx="83.5" cy="74.5" r="1.2" fill="#fff"/><circle cx="109.5" cy="74.5" r="1.2" fill="#fff"/>
          <path d="M84 92 Q95 101 106 92" stroke="#5c2d14" stroke-width="3" stroke-linecap="round"/>
          <!-- Átvevő kéz -->
          <path d="M36 154 L-32 142" stroke="#efb98b" stroke-width="18" stroke-linecap="round"/>
        </g>
        <!-- Padló / pult alul -->
        <rect x="0" y="272" width="860" height="88" fill="#4f2d14" stroke="#211005" stroke-width="4"/>
      </svg>`;
    }

    // IV. Új nemzedék: Nyitott, ragyogó Kézikönyv + +5 XP kristály medál!
    const xpVal = this.cinematicInfo?.xpEarned || 5;
    return `<svg viewBox="0 0 860 360" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="c3bg" cx="50%" cy="46%" r="65%">
          <stop offset="0%" stop-color="#4c2378"/>
          <stop offset="52%" stop-color="#2c173d"/>
          <stop offset="100%" stop-color="#170d1e"/>
        </radialGradient>
        <radialGradient id="c3aura" cx="50%" cy="48%" r="38%">
          <stop offset="0%" stop-color="#ffe066" stop-opacity="0.55"/>
          <stop offset="50%" stop-color="#b574ff" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#2c173d" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="860" height="360" fill="url(#c3bg)"/>
      <rect width="860" height="360" fill="url(#c3aura)"/>
      <!-- Ragyogó csillag-szikrák -->
      <g fill="#ffe680">
        <polygon points="210,70 214,82 226,86 214,90 210,102 206,90 194,86 206,82"/>
        <polygon points="650,62 654,74 666,78 654,82 650,94 646,82 634,78 646,74"/>
        <polygon points="155,210 158,218 166,221 158,224 155,232 152,224 144,221 152,218"/>
        <polygon points="705,218 708,226 716,229 708,232 705,240 702,232 694,229 702,226"/>
      </g>
      <!-- Nyitott pergamen Kézikönyv a tölgy asztalon -->
      <g transform="translate(230 148)">
        <rect x="0" y="28" width="400" height="128" rx="12" fill="#5e3315" stroke="#241106" stroke-width="4"/>
        <path d="M18 32 Q110 14 200 38 Q290 14 382 32 V142 Q290 124 200 146 Q110 124 18 142 Z" fill="#f4e4bf" stroke="#70471f" stroke-width="3"/>
        <line x1="200" y1="36" x2="200" y2="146" stroke="#996d3a" stroke-width="3"/>
        <g stroke="#8c6232" stroke-width="3.5" stroke-linecap="round" opacity="0.65">
          <line x1="48" y1="62" x2="170" y2="62"/><line x1="48" y1="80" x2="155" y2="80"/>
          <line x1="48" y1="98" x2="164" y2="98"/><line x1="48" y1="116" x2="132" y2="116"/>
          <line x1="230" y1="62" x2="352" y2="62"/><line x1="230" y1="80" x2="340" y2="80"/>
          <line x1="230" y1="98" x2="348" y2="98"/><line x1="230" y1="116" x2="316" y2="116"/>
        </g>
      </g>
      <!-- Központi lebegő +5 XP kristály medál -->
      <g transform="translate(362 34)">
        <circle cx="68" cy="68" r="58" fill="#52248a" stroke="#ffe075" stroke-width="4.5"/>
        <circle cx="68" cy="68" r="47" fill="#6f32b8" stroke="#e3c2ff" stroke-width="2" stroke-dasharray="6 4"/>
        <polygon points="68,26 94,58 68,108 42,58" fill="#b878ff" stroke="#2e1057" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="68,26 82,58 68,70 54,58" fill="#f0deff"/>
        <rect x="20" y="96" width="96" height="30" rx="15" fill="#ffd447" stroke="#4f2604" stroke-width="3"/>
        <text x="68" y="117" text-anchor="middle" fill="#3b1903" font-size="18" font-weight="900">+${xpVal} XP</text>
      </g>
    </svg>`;
  }

  // Apai örökség választó: legfeljebb 4 megfizethető Kocsmáros tudás a Kézikönyvből
  getLegacyChoiceNodes() {
    const preferredIds = ['furgeLeptek', 'hazigazdaAura', 'aranyerzek', 'hazAjandekaPlus'];
    const byId = Object.fromEntries(SKILL_TREE_NODES.map((n) => [n.id, n]));
    const picks = [];

    const addIfEligible = (node) => {
      if (!node || picks.some((p) => p.id === node.id)) return;
      if (this.storage.canBuySkill(node.id)) {
        picks.push(node);
      }
    };

    for (const id of preferredIds) addIfEligible(byId[id]);
    if (picks.length < 4) {
      for (const node of SKILL_TREE_NODES) {
        if (picks.length >= 4) break;
        if (node.branch === 'bartender' && !node.isMinor) addIfEligible(node);
      }
    }
    if (picks.length < 4) {
      for (const node of SKILL_TREE_NODES) {
        if (picks.length >= 4) break;
        if (node.branch === 'bartender') addIfEligible(node);
      }
    }
    return picks;
  }

  getFatherJournalTitle(skillId) {
    const titles = {
      furgeLeptek: '„Ne állj meg a pult mögött”',
      hazigazdaAura: '„A gazda szeme gyorsítja a csapot”',
      aranyerzek: '„Minden garas számít”',
      hazAjandekaPlus: '„Egy kör a ház ajándékaként”',
      batoritoKialtas: '„Jó szóval pörög a játék”',
      hirnevMagnet: '„A jó hír messzire száll”',
      vasIdegzet: '„Hideg fejjel a pult mögött”',
      italIsmeret: '„A jó csapolás titka”',
      torzsvendeg: '„Becsüld meg a törzsvendéget”',
      zaroraKolompPlus: '„A záróra-kolomp ereje”',
      oriashordoPlus: '„A pince öreg tölgyhordója”',
    };
    return titles[skillId] || '„Apád jegyzete”';
  }

  getFatherLegacyQuote(skillId) {
    const quotes = {
      furgeLeptek: '„Gyors lábakkal minden sarokba odaérsz, fiam.”',
      hazigazdaAura: '„Ha a gépek közelében állsz, gyorsabban pörögnek.”',
      aranyerzek: '„Így marad több arany a kasszában minden este.”',
      hazAjandekaPlus: '„Ha szorul a hurok, indíts egy ingyen sortüzet!”',
      batoritoKialtas: '„A darts és a biliárd mellett állva felgyorsítod őket.”',
      hirnevMagnet: '„Több kezdő hírnévvel és jobb jóhírrel indulhatsz.”',
      vasIdegzet: '„Kevesebb hírnevet vesztesz egy-egy morcos vendégen.”',
      italIsmeret: '„Minden italtorony erősebben hat majd a vendégekre.”',
      torzsvendeg: '„Az öreg törzsvendég dumával feltartja a sort.”',
      zaroraKolompPlus: '„Egyetlen kongatás hátralöki a türelmetlen vendégeket.”',
      oriashordoPlus: '„Gördítsd végig a hordót az egész termen!”',
    };
    return quotes[skillId] || '„Vidd tovább ezt a tapasztalatot, fiam.”';
  }

  openLegacyCinematic(info = {}) {
    this.cinematicInfo = info;
    this.cinematicSceneIdx = 0;
    this.selectedLegacySkillId = null;
    this.claimedLegacySkill = null;
    this.el.bankruptcyModal.classList.add('hidden');
    this.el.legacyCinematicModal?.classList.remove('hidden');
    this.renderLegacyCinematicScene(0);
  }

  renderLegacyCinematicChoices() {
    const container = this.el.cinematicChoices;
    if (!container) return;
    const choices = this.getLegacyChoiceNodes();
    if (choices.length === 0) {
      container.classList.add('hidden');
      container.innerHTML = '';
      this.selectedLegacySkillId = null;
      return;
    }

    if (!this.selectedLegacySkillId || !choices.some((c) => c.id === this.selectedLegacySkillId)) {
      this.selectedLegacySkillId = choices[0].id;
    }

    container.classList.remove('hidden');
    container.innerHTML = '';

    for (const node of choices) {
      const rank = this.storage.getSkillRank(node.id);
      const cost = this.storage.getSkillCost(node.id);
      const isSelected = node.id === this.selectedLegacySkillId;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `cin-choice-card ${isSelected ? 'selected' : ''}`;
      card.innerHTML = `
        ${isSelected ? '<span class="cin-choice-check">✓</span>' : ''}
        <span class="cin-choice-ico">${getSvgIcon(node.icon)}</span>
        <span class="cin-choice-body">
          <span class="cin-choice-head">
            <span class="cin-choice-name">${this.getFatherJournalTitle(node.id)}</span>
            <span class="cin-choice-cost">${cost} XP</span>
          </span>
          <span class="cin-choice-quote">${this.getFatherLegacyQuote(node.id)}</span>
          <span class="cin-choice-effect">${node.effectText(rank)}</span>
        </span>
      `;
      card.addEventListener('click', () => {
        this.sfx.playClick();
        this.selectedLegacySkillId = node.id;
        this.renderLegacyCinematicChoices();
        this.updateCinematicNextButton();
      });
      container.appendChild(card);
    }
  }

  updateCinematicNextButton() {
    if (!this.el.btnCinematicNext) return;
    if (this.cinematicSceneIdx === 2) {
      this.el.btnCinematicNext.textContent = 'Napló átvétele ➔';
    } else if (this.cinematicSceneIdx === 3) {
      this.el.btnCinematicNext.textContent = 'Belépés a kocsmába ▶';
    } else {
      this.el.btnCinematicNext.textContent = 'Tovább ➔';
    }
  }

  renderLegacyCinematicScene(idx) {
    const remXp = this.storage.getXp();

    const scenes = [
      {
        chapter: 'I. FEJEZET • AZ ÉVEK MÚLÁSA',
        title: 'Az öreg kocsmáros elfáradt…',
        text: 'Egyetlen sörágyúval már nem tudta egyedül tartani a pultot. A hosszú évek nyomot hagytak rajta — haja és szakálla megőszült, ereje fogytán volt.',
      },
      {
        chapter: 'II. FEJEZET • AZ UTOLSÓ ÉJSZAKA',
        title: 'Semmi baj, ha elbukik a kocsma',
        text: 'Az öreg kocsmáros békésen letette utolsó korsóját és örök álomra hajtotta a fejét. <strong>Ne aggódj, semmi baj nincs azzal, ha elbuksz</strong> — ebben a játékban minden este tapasztalata megmarad a következő nemzedéknek.',
      },
      {
        chapter: 'III. FEJEZET • APÁD NAPLÓJA',
        title: 'Apád naplója a fiának',
        text: `A pult alatt megtaláltad <strong>apád kopott naplóját</strong>, amelybe minden tapasztalatát lejegyezte. Válaszd ki, melyik tanácsát viszed magaddal (elérhető: <strong>${remXp} XP</strong>):`,
      },
      {
        chapter: 'IV. FEJEZET • ÚJ KEZDET',
        title: 'Megörökölted apád kocsmáját.',
        text: 'A kocsma kulcsa, a bőrkötény és apád naplója már a tiéd. Ideje kinyitni az ajtót és újra felvirágoztatni a helyet.',
      },
    ];

    const clamped = Math.max(0, Math.min(scenes.length - 1, idx));
    this.cinematicSceneIdx = clamped;
    const sc = scenes[clamped];

    if (this.el.cinematicChapter) this.el.cinematicChapter.textContent = sc.chapter;
    if (this.el.cinematicTitle) this.el.cinematicTitle.textContent = sc.title;
    if (this.el.cinematicText) this.el.cinematicText.innerHTML = sc.text;

    const isChoiceScene = clamped === 2;
    this.el.cinematicStage?.classList.toggle('compact-stage', isChoiceScene);
    if (isChoiceScene) {
      this.renderLegacyCinematicChoices();
    } else if (this.el.cinematicChoices) {
      this.el.cinematicChoices.classList.add('hidden');
      this.el.cinematicChoices.innerHTML = '';
    }

    if (this.el.btnCinematicHandbook) {
      const showHb = clamped === 3 && remXp > 0;
      this.el.btnCinematicHandbook.classList.toggle('hidden', !showHb);
      if (showHb) {
        this.el.btnCinematicHandbook.textContent = `📖 Apád naplója (${remXp} XP)`;
      }
    }

    this.updateCinematicNextButton();

    if (this.el.cinematicArt) {
      // Animáció újraindítása jelenetváltáskor
      this.el.cinematicArt.style.animation = 'none';
      void this.el.cinematicArt.offsetWidth;
      this.el.cinematicArt.style.animation = '';
      this.el.cinematicArt.innerHTML = this.getLegacyCinematicSceneSvg(clamped);
    }

    if (this.el.cinematicDots) {
      const dots = this.el.cinematicDots.querySelectorAll('.cinematic-dot');
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === clamped);
        d.classList.toggle('done', i < clamped);
      });
    }

    this.sfx.playCinematicChord(clamped);
  }

  advanceLegacyCinematic() {
    if (this.cinematicSceneIdx === 2) {
      // 3. jelenet: Apád naplójából kiválasztott tapasztalat átadása
      const chosen = SKILL_TREE_NODES.find((n) => n.id === this.selectedLegacySkillId);
      if (chosen && this.storage.canBuySkill(chosen.id)) {
        if (this.storage.buySkill(chosen.id)) {
          this.claimedLegacySkill = chosen;
          this.sfx.playUpgrade();
          this.rebuildBuildCardsUI();
          this.refreshMainMenuStats();
        }
      }
      this.renderLegacyCinematicScene(3);
      return;
    }
    if (this.cinematicSceneIdx < 3) {
      this.renderLegacyCinematicScene(this.cinematicSceneIdx + 1);
    } else {
      this.finishLegacyCinematic(false, false);
    }
  }

  finishLegacyCinematic(wasSkipped = false, forceHandbook = false) {
    if (!this.el.legacyCinematicModal || this.el.legacyCinematicModal.classList.contains('hidden')) return;
    const claimed = this.claimedLegacySkill;
    this.el.legacyCinematicModal.classList.add('hidden');
    this.cinematicInfo = null;
    this.sfx.playPageFlip();
    this.rebuildBuildCardsUI();
    this.refreshMainMenuStats();

    if (forceHandbook) {
      this.openHandbook();
      return;
    }

    // Ha átugrotta a szinematicot mielőtt választott volna, akkor se vesszen el az XP: nyissuk meg a naplót (Kézikönyv)
    if (wasSkipped && !claimed && this.storage.getXp() > 0) {
      this.openHandbook();
      return;
    }

    // Közvetlenül visszadob az örökölt kocsmába — felesleges plusz feliratok nélkül!
    this.storage.selectRegion(this.storage.getRegionId());
    this.launchPreparedNewTavern({ fromLegacy: true });
  }

  // --- VIP KASZINÓ SZERENCSEAUTOMATA (3 TÁRCSÁS ANIMÁLT MODÁL) ---
  openSlotMachine() {
    if (!this.game || this.game.mode !== 'playing') return;
    if (!this.storage.getBonuses().unlockVip) return;
    this.hideTooltip();
    this.game.setSlotModalOpen(true);
    this.el.slotModal.classList.remove('hidden');
    this.refreshSlotMachineUI();
    if (!this.slotSpinning) {
      this.el.slotReels[0].innerHTML = getSvgIcon('goldMug');
      this.el.slotReels[1].innerHTML = getSvgIcon('silverStar');
      this.el.slotReels[2].innerHTML = getSvgIcon('bronzeMug');
    }
  }

  closeSlotMachine() {
    if (this.slotSpinning) return;
    this.el.slotModal.classList.add('hidden');
    this.game?.setSlotModalOpen(false);
    this.refreshHUD();
  }

  refreshSlotMachineUI() {
    if (!this.game) return;
    const cost = this.storage.getSlotSpinCost();
    const gold = Math.floor(this.game.gold);
    this.el.slotGoldVal.textContent = `${gold}`;
    this.el.slotSpinCount.textContent = `${this.storage.getSlotSpins()}`;
    this.el.btnSlotSpin.textContent = this.slotSpinning
      ? 'PÖRGÉS...'
      : `PÖRGETÉS — ${cost} Arany`;
    this.el.btnSlotSpin.disabled = this.slotSpinning || gold < cost;
  }

  spinSlotMachine() {
    if (this.slotSpinning || !this.game) return;
    const cost = this.storage.getSlotSpinCost();
    if (!this.game.spendGoldForSlotSpin(cost)) {
      this.showBanner('Nincs elég Arany a pörgetéshez!', 'warn');
      return;
    }

    this.slotSpinning = true;
    this.sfx.playSlotLever();
    this.refreshSlotMachineUI();

    const outcome = rollSlotOutcome();
    this.el.slotResultBox.className = 'slot-result-box spinning';
    this.el.slotResultBox.innerHTML = `
      <div class="slot-result-tier">PÖRGETÉS FOLYAMATBAN...</div>
      <div class="slot-result-name">Forognak a réztárcsák!</div>
      <div class="slot-result-desc">Sok szerencsét a VIP Szerencseautomatán!</div>
    `;

    const reelStopped = [false, false, false];
    for (const r of this.el.slotReels) r.classList.add('is-spinning');

    // Gyors pörgő szimbólum-csere hanggal
    let tickCount = 0;
    const spinInterval = setInterval(() => {
      tickCount++;
      this.sfx.playSlotTick(tickCount % 5);
      for (let i = 0; i < 3; i++) {
        if (!reelStopped[i]) {
          const sym = SLOT_REEL_SYMBOLS[(tickCount + i * 2) % SLOT_REEL_SYMBOLS.length];
          this.el.slotReels[i].innerHTML = getSvgIcon(sym);
        }
      }
    }, 68);

    const stopTimes = [780, 1220, 1680];
    stopTimes.forEach((ms, idx) => {
      const tid = setTimeout(() => {
        reelStopped[idx] = true;
        this.el.slotReels[idx].classList.remove('is-spinning');
        this.el.slotReels[idx].innerHTML = getSvgIcon(outcome.reels[idx]);
        this.el.slotReels[idx].classList.add('reel-landed');
        setTimeout(() => this.el.slotReels[idx].classList.remove('reel-landed'), 260);
        this.sfx.playSlotStop(idx);

        if (idx === 2) {
          clearInterval(spinInterval);
          this.slotSpinning = false;
          this.sfx.playSlotWin(outcome.tier);
          this.game.applySlotBuffReward(outcome.buff);

          const tierClass = `tier-${outcome.tier}`;
          this.el.slotResultBox.className = `slot-result-box won ${tierClass}`;
          this.el.slotResultBox.innerHTML = `
            <div class="slot-result-tier">${outcome.buff.tierLabel}</div>
            <div class="slot-result-name">${outcome.buff.name}</div>
            <div class="slot-result-desc">${outcome.buff.description}</div>
          `;
          this.refreshSlotMachineUI();
          this.renderActiveBuffs();
          this.showBanner(
            outcome.tier === 'jackpot'
              ? `ARANY JACKPOT! ${outcome.buff.name} (ÖRÖKÖS!)`
              : `VIP Automata: ${outcome.buff.name}!`,
            outcome.tier === 'jackpot' ? 'gold' : 'normal'
          );
        }
      }, ms);
      this.slotTimers.push(tid);
    });
  }

  handleUpstairsAction(actionId) {
    if (actionId === 'board') {
      this.openSkillTree();
    } else if (actionId === 'handbook') {
      this.openHandbook();
    } else if (actionId === 'bed') {
      this.sleepAndStartNextDay();
    } else if (actionId === 'chest') {
      this.openBankModal();
    }
  }

  bindUIEvents() {
    this.el.btnStartRun.addEventListener('click', () => {
      this.startNextDay();
    });

    if (this.el.btnNewGameZero) {
      this.el.btnNewGameZero.addEventListener('click', () => {
        this.sfx.playClick();
        if (this.el.resetSaveModal) this.el.resetSaveModal.classList.remove('hidden');
      });
    }
    if (this.el.btnCancelResetSave) {
      this.el.btnCancelResetSave.addEventListener('click', () => {
        this.sfx.playClick();
        this.el.resetSaveModal?.classList.add('hidden');
      });
    }
    if (this.el.resetSaveModal) {
      this.el.resetSaveModal.addEventListener('click', (e) => {
        if (e.target === this.el.resetSaveModal) this.el.resetSaveModal.classList.add('hidden');
      });
    }
    if (this.el.btnConfirmResetSave) {
      this.el.btnConfirmResetSave.addEventListener('click', () => {
        this.resetGameFromZero();
      });
    }

    this.el.btnReplayTutorial.addEventListener('click', () => {
      this.storage.setTutorialDone(false);
      this.startNextDay();
    });

    // Nap vége / alvás átfedés kattintásra gyorsítható (kivéve reggeli ébredésnél)
    this.el.sleepTransition.addEventListener('click', () => {
      if (!this.el.sleepTransition.classList.contains('sunrise-mode')) {
        this.hideSleepOverlay();
      }
    });

    this.el.btnUpMainMenu.addEventListener('click', () => {
      this.hideSleepOverlay();
      this.el.upstairsHud.classList.add('hidden');
      this.el.upstairsWorldLayer.classList.add('hidden');
      this.el.skillModal.classList.add('hidden');
      this.el.handbookModal.classList.add('hidden');
      this.el.newTavernModal.classList.add('hidden');
      this.el.bankModal?.classList.add('hidden');
      this.game?.returnToMainMenu();
      this.el.mainMenu.classList.remove('hidden');
      this.refreshMainMenuStats();
    });

    // Önkéntes „Új kocsma nyitása” gombok (Emeleti HUD + Parafatabla fejléc + megerősítő ablak)
    this.el.btnUpNewTavern.addEventListener('click', () => this.openNewTavernModal());
    this.el.btnCorkboardNewTavern.addEventListener('click', () => this.openNewTavernModal());
    this.el.btnCancelNewTavern.addEventListener('click', () => this.closeNewTavernModal());
    this.el.btnConfirmNewTavern.addEventListener('click', () => this.confirmNewTavern());
    this.el.newTavernModal.addEventListener('click', (e) => {
      if (e.target === this.el.newTavernModal) this.closeNewTavernModal();
    });
    this.el.btnBankruptRestart.addEventListener('click', () => this.restartFromBankruptcy());
    this.el.btnBankruptMenu.addEventListener('click', () => this.returnToMenuFromBankruptcy());
    this.el.btnCinematicSkip?.addEventListener('click', () => this.finishLegacyCinematic(true, false));
    this.el.btnCinematicHandbook?.addEventListener('click', () => this.finishLegacyCinematic(false, true));
    this.el.btnCinematicNext?.addEventListener('click', () => this.advanceLegacyCinematic());
    this.el.btnHandbookStartTavern.addEventListener('click', () => this.launchPreparedNewTavern());

    // VIP Szerencseautomata modál események + 04:00 záróra utáni felmenetel gomb
    this.el.btnSlotSpin.addEventListener('click', () => this.spinSlotMachine());
    this.el.btnCloseSlot.addEventListener('click', () => this.closeSlotMachine());
    this.el.slotModal.addEventListener('click', (e) => {
      if (e.target === this.el.slotModal) this.closeSlotMachine();
    });
    this.el.btnAfterHoursUpstairs.addEventListener('click', () => {
      this.game?.finishAfterHoursAndGoUpstairs();
    });

    // Kocsmai Takarékpénztár (Kamat-Széf) gombok és műveletek
    this.el.btnHudBank?.addEventListener('click', () => this.openBankModal());
    this.el.btnUpBank?.addEventListener('click', () => this.openBankModal());
    this.el.btnCloseBank?.addEventListener('click', () => this.closeBankModal());
    this.el.bankModal?.addEventListener('click', (e) => {
      if (e.target === this.el.bankModal) this.closeBankModal();
    });
    if (this.el.bankModal) {
      for (const btn of this.el.bankModal.querySelectorAll('[data-bank-dep]')) {
        btn.addEventListener('click', () => {
          if (!this.game) return;
          const raw = btn.dataset.bankDep;
          const amt = raw === 'all' ? this.game.getAvailableGoldForBank() : Number(raw);
          const moved = this.game.depositGoldToBank(amt);
          if (moved > 0) {
            this.renderBankModal();
            this.refreshHUD();
            this.refreshUpstairsUI();
          }
        });
      }
      for (const btn of this.el.bankModal.querySelectorAll('[data-bank-wd]')) {
        btn.addEventListener('click', () => {
          if (!this.game) return;
          const moved = this.game.withdrawGoldFromBank();
          if (moved > 0) {
            this.renderBankModal();
            this.refreshHUD();
            this.refreshUpstairsUI();
          }
        });
      }
    }
    const doCustomDep = () => {
      if (!this.game || !this.el.bankCustomInput) return;
      const amt = Math.floor(Number(this.el.bankCustomInput.value) || 0);
      if (amt <= 0) return;
      const moved = this.game.depositGoldToBank(amt);
      if (moved > 0) {
        this.el.bankCustomInput.value = '';
        this.renderBankModal();
        this.refreshHUD();
        this.refreshUpstairsUI();
      }
    };
    this.el.btnBankCustomDep?.addEventListener('click', doCustomDep);
    this.el.bankCustomInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doCustomDep();
      }
    });

    // 1 kattintásos „Teljes Kocsma” kamera-nézet gomb ([F] gyorsbillentyűvel is!)
    this.el.btnCamOverview?.addEventListener('click', () => {
      this.game?.toggleOverviewCamera();
    });

    // Beállítások gombok (Főmenü, HUD fogaskerék a sebességváltó mellett, Emeleti HUD, Szünet menü)
    this.el.btnHudSettings?.addEventListener('click', () => this.openSettingsModal());
    this.el.btnUpSettings?.addEventListener('click', () => this.openSettingsModal());
    this.el.btnMenuSettings?.addEventListener('click', () => this.openSettingsModal());
    this.el.btnMenuSettingsTop?.addEventListener('click', () => this.openSettingsModal());
    this.el.btnPauseSettings?.addEventListener('click', () => {
      this.el.pauseMenuModal.classList.add('hidden');
      this.openSettingsModal({ returnToPause: true });
    });
    this.el.btnCloseSettings?.addEventListener('click', () => this.closeSettingsModal());
    this.el.btnSetRunUpstairs?.addEventListener('click', () => {
      this._wasPausedBeforeSettings = false;
      this.closeSettingsModal();
      this.goUpstairs({ fromDayEnd: false });
    });
    this.el.btnSetRunRestart?.addEventListener('click', () => {
      this._wasPausedBeforeSettings = false;
      this.closeSettingsModal();
      this.startNextDay();
    });
    this.el.btnSetRunMainMenu?.addEventListener('click', () => {
      this._wasPausedBeforeSettings = false;
      this.closeSettingsModal();
      this.setTutorialStep(null);
      this.game?.returnToMainMenu();
      this.el.hud.classList.add('hidden');
      this.el.worldUiLayer.classList.add('hidden');
      this.el.upstairsHud.classList.add('hidden');
      this.el.upstairsWorldLayer.classList.add('hidden');
      this.el.mainMenu.classList.remove('hidden');
      this.refreshMainMenuStats();
    });
    this.el.settingsModal?.addEventListener('click', (e) => {
      if (e.target === this.el.settingsModal) this.closeSettingsModal();
    });
    for (const tabBtn of this.el.settingsTabs || []) {
      tabBtn.addEventListener('click', () => {
        this.cancelKeyRebind();
        this.activeSettingsTab = tabBtn.dataset.settingsTab || 'gameplay';
        this.sfx.playClick();
        this.renderSettingsModal();
      });
    }

    // Főmenü gyors nyelvváltó (HU / EN)
    this.el.btnMenuLangHu?.addEventListener('click', () => {
      this.sfx.playClick();
      this.settings?.set('language', 'hu');
    });
    this.el.btnMenuLangEn?.addEventListener('click', () => {
      this.sfx.playClick();
      this.settings?.set('language', 'en');
    });

    // Interaktív billentyű-átkötés elkapása (Irányítás fül)
    window.addEventListener(
      'keydown',
      (e) => {
        if (!this.rebindingAction) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.code === 'Escape') {
          this.cancelKeyRebind();
          return;
        }
        const action = this.rebindingAction;
        this.cancelKeyRebind();
        this.settings?.setKeybind(action, e.code);
        this.sfx.playClick();
        this.renderSettingsModal();
      },
      true
    );

    // ESC zárja a nyitott modálokat + Szinematic billentyűzet vezérlés (Szóköz/Enter/Nyíl: Tovább, ESC: Átugrás)
    window.addEventListener('keydown', (e) => {
      if (this.rebindingAction) return;
      if (this.el.legacyCinematicModal && !this.el.legacyCinematicModal.classList.contains('hidden')) {
        if (e.code === 'Escape') {
          e.preventDefault();
          this.finishLegacyCinematic(true);
        } else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
          e.preventDefault();
          this.advanceLegacyCinematic();
        }
        return;
      }
      if (e.code !== 'Escape') return;
      if (this.el.settingsModal && !this.el.settingsModal.classList.contains('hidden')) {
        this.closeSettingsModal();
      } else if (this.el.resetSaveModal && !this.el.resetSaveModal.classList.contains('hidden')) {
        this.el.resetSaveModal.classList.add('hidden');
      } else if (this.el.bankModal && !this.el.bankModal.classList.contains('hidden')) {
        this.closeBankModal();
      } else if (!this.el.newTavernModal.classList.contains('hidden')) {
        this.closeNewTavernModal();
      } else if (!this.el.slotModal.classList.contains('hidden')) {
        this.closeSlotMachine();
      } else if (!this.el.guestListModal.classList.contains('hidden')) {
        this.closeGuestList();
      } else if (!this.el.pauseMenuModal.classList.contains('hidden')) {
        this.closePauseMenu(true);
      } else if (!this.el.skillModal.classList.contains('hidden')) {
        this.closeSkillTree();
      } else if (!this.el.handbookModal.classList.contains('hidden')) {
        this.closeHandbook();
      }
    });

    // 1 gombos sebességváltó (kattintásra léptet: 0.5x -> 1x -> 2x -> 3x -> 4x -> 0.5x) + Szünet gomb mellette
    if (this.el.btnSpeedCycle) {
      this.el.btnSpeedCycle.addEventListener('click', () => {
        if (!this.game) return;
        const order = [0.5, 1, 2, 3, 4];
        const cur = this.game.speedMultiplier || 1;
        const idx = order.indexOf(cur);
        const next = order[(idx + 1) % order.length];
        this.game.setSpeed(next);
      });
    }
    if (this.el.btnHudPause) {
      this.el.btnHudPause.addEventListener('click', () => {
        if (!this.game) return;
        this.game.setPaused(!this.game.paused);
      });
    }

    // Kamerakövetés kapcsoló a Menü ablakban
    if (this.el.btnCamFollow) {
      this.el.btnCamFollow.addEventListener('click', () => {
        if (this.game) this.game.toggleCameraFollow();
      });
    }

    // VENDÉGLISTA kinyitott könyv (5 fül + lapozás + lapozáshang + billentyűzet)
    this.el.btnGuestList.addEventListener('click', () => this.openGuestList());
    this.el.btnCloseGuestList.addEventListener('click', () => this.closeGuestList());
    this.el.guestListModal.addEventListener('click', (e) => {
      if (e.target === this.el.guestListModal) this.closeGuestList();
    });
    for (const tabBtn of this.el.guestBookTabs) {
      tabBtn.addEventListener('click', () => {
        const tabKey = tabBtn.dataset.guestTab || 'melosok';
        this.guestBookTab = tabKey;
        this.guestBookSpread = 0;
        this.sfx.playPageFlip();
        this.renderGuestList();
      });
    }
    this.el.btnGuestPrev.addEventListener('click', () => {
      if (this.guestBookSpread > 0) {
        this.guestBookSpread -= 1;
        this.sfx.playPageFlip();
        this.renderGuestList();
      }
    });
    this.el.btnGuestNext.addEventListener('click', () => {
      const list = this.getTabGuests();
      const maxSpread = Math.max(0, Math.ceil(list.length / 2) - 1);
      if (this.guestBookSpread < maxSpread) {
        this.guestBookSpread += 1;
        this.sfx.playPageFlip();
        this.renderGuestList();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (this.el.guestListModal.classList.contains('hidden')) return;
      if (e.code === 'ArrowLeft' && this.guestBookSpread > 0) {
        this.guestBookSpread -= 1;
        this.sfx.playPageFlip();
        this.renderGuestList();
      } else if (e.code === 'ArrowRight') {
        const list = this.getTabGuests();
        const maxSpread = Math.max(0, Math.ceil(list.length / 2) - 1);
        if (this.guestBookSpread < maxSpread) {
          this.guestBookSpread += 1;
          this.sfx.playPageFlip();
          this.renderGuestList();
        }
      }
    });

    // Játékmenü ablak eseményei
    this.el.btnResumeGame.addEventListener('click', () => this.closePauseMenu(true));
    this.el.pauseMenuModal.addEventListener('click', (e) => {
      if (e.target === this.el.pauseMenuModal) this.closePauseMenu(true);
    });
    this.el.btnPauseUpstairs.addEventListener('click', () => {
      this.closePauseMenu(false);
      this.goUpstairs({ fromDayEnd: false });
    });
    this.el.btnPauseRestart.addEventListener('click', () => {
      this.closePauseMenu(false);
      this.startNextDay();
    });
    this.el.btnPauseMainMenu.addEventListener('click', () => {
      this.closePauseMenu(false);
      this.setTutorialStep(null);
      this.game?.returnToMainMenu();
      this.el.hud.classList.add('hidden');
      this.el.worldUiLayer.classList.add('hidden');
      this.el.upstairsHud.classList.add('hidden');
      this.el.upstairsWorldLayer.classList.add('hidden');
      this.el.mainMenu.classList.remove('hidden');
      this.refreshMainMenuStats();
    });

    this.el.btnPause.addEventListener('click', () => {
      if (this.game) this.game.togglePause();
    });

    this.el.btnMute.addEventListener('click', () => {
      const next = !this.sfx.muted;
      if (this.settings) {
        this.settings.set('muted', next);
      } else {
        this.sfx.setMuted(next);
      }
      this.el.btnMute.textContent = next
        ? getLanguage() === 'en' ? 'Audio: Muted' : 'Hang: Néma'
        : getLanguage() === 'en' ? 'Audio: On' : 'Hang: Be';
      this.el.btnMute.classList.toggle('active-toggle', next);
    });

    // Parafatabla & Kézikönyv SZIGORÚAN az Emeleti hálószobában, napok között nyitható meg [E] gombbal!
    this.el.btnSkillTree.addEventListener('click', () => {
      if (this.game && this.game.mode === 'playing') {
        this.showBanner('A Parafatabla és a Kézikönyv az Emeleti hálószobában, a napok között nyitható meg [E] gombbal!', 'warn');
        return;
      }
      this.openSkillTree();
    });
    this.el.btnMenuSkills.addEventListener('click', () => this.goUpstairs({ fromDayEnd: false }));
    this.el.btnMenuHandbook?.addEventListener('click', () => {
      this.sfx.playPageFlip();
      this.openHandbook({ returnTo: 'mainMenu' });
    });
    this.el.btnCloseSkills.addEventListener('click', () => this.closeSkillTree());
    this.el.btnCloseHandbook.addEventListener('click', () => this.closeHandbook());
    this.el.handbookModal.addEventListener('click', (e) => {
      if (e.target === this.el.handbookModal) this.closeHandbook();
    });

    // 3 mappa-fül váltása a Parafatablán (1. Arzenál & Kombók / 2. Torony Skillfák / 3. Kocsma Felújítása)
    for (const tabBtn of this.el.stFolderTabs) {
      tabBtn.addEventListener('click', () => {
        const nextTab = tabBtn.dataset.stTab;
        this.activeSkillTab =
          nextTab === 'arsenal' || nextTab === 'turrets' || nextTab === 'tavern'
            ? nextTab
            : 'tavern';
        this.sfx.playPageFlip();
        if (this.activeSkillTab === 'turrets') {
          this.selectedSkillId = `tp_${this.activeTurretTreeId}_tm0`;
        } else {
          const firstInTab = SKILL_TREE_NODES.find((n) =>
            this.activeSkillTab === 'arsenal'
              ? n.branch === 'arsenal' || n.branch === 'synergy'
              : n.branch === 'tavern'
          );
          if (firstInTab) this.selectedSkillId = firstInTab.id;
        }
        this.renderSkillTree();
      });
    }

    // Kingdom Rush Körmenü gombok
    this.el.btnRadialUpgrade.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideTooltip();
      if (this.game) this.game.upgradeSelectedTower();
    });
    this.el.btnRadialUpgrade.addEventListener('mouseenter', (e) => {
      const t = this.game?.selectedTower;
      if (!t) return;
      const spec = TOWERS[t.typeId];
      const stats = this.game.getTowerStats(t);
      const upState = this.game.getUpgradeStatus(t);
      const nextStats = t.level < 3 ? this.game.getTowerStats(t, t.level + 1) : null;
      const showCompare = nextStats && upState.status !== 'max';

      const detail =
        spec.kind === 'turret'
          ? showCompare
            ? `Hatótáv: ${fmtUpgradeJump(`${stats.range.toFixed(1)} m`, `${nextStats.range.toFixed(1)} m`)}<br/>Tűzgyorsaság: ${fmtUpgradeJump(`${stats.fireRate.toFixed(2)}/mp`, `${nextStats.fireRate.toFixed(2)}/mp`)}<br/>Kiszolgálás: ${fmtUpgradeJump(`${Math.round(stats.intoxicationDamage)}%`, `${Math.round(nextStats.intoxicationDamage)}%`)} • Pajzsbontás: ${fmtUpgradeJump(stats.toleranceDamage.toFixed(1), nextStats.toleranceDamage.toFixed(1))}`
            : `Hatótáv: ${stats.range.toFixed(1)} m • Tűzgyorsaság: ${stats.fireRate.toFixed(2)}/mp • Kiszolgálás: ${Math.round(stats.intoxicationDamage)}%`
          : t.typeId === 'rendeles'
          ? showCompare
            ? `Szkennelési táv: ${fmtUpgradeJump(`${stats.range.toFixed(1)} m`, `${nextStats.range.toFixed(1)} m`)}<br/>Bónusz: ${fmtUpgradeJump(`+${Math.round((stats.scanBonus - 1) * 100)}%`, `+${Math.round((nextStats.scanBonus - 1) * 100)}%`)}`
            : `Szkennelési táv: ${stats.range.toFixed(1)} m • Bónusz: +${Math.round((stats.scanBonus - 1) * 100)}%`
          : showCompare
          ? `Hatótáv: ${fmtUpgradeJump(`${stats.range.toFixed(1)} m`, `${nextStats.range.toFixed(1)} m`)}<br/>Feltartás: ${fmtUpgradeJump(`${stats.holdDuration.toFixed(1)} mp`, `${nextStats.holdDuration.toFixed(1)} mp`)} (${stats.maxTargets} fő)`
          : `Hatótáv: ${stats.range.toFixed(1)} m • Feltartás: ${stats.holdDuration.toFixed(1)} mp (${stats.maxTargets} fő)`;

      if (upState.status === 'locked') {
        this.showTooltip(
          e.clientX,
          e.clientY,
          `${spec.name} — Fejlesztés zárolva (${t.level} > ${t.level + 1}. szint)`,
          `${detail}<br/><span style="color:#d8a8ff">Oldd fel a <strong>${upState.reqSkillName}</strong> csomópontot a Parafatablán Hírnévért!</span>`,
          t.typeId
        );
      } else {
        this.showTooltip(
          e.clientX,
          e.clientY,
          upState.status === 'max'
            ? `${spec.name} (Max. szint)`
            : `Fejlesztés: ${t.level}. szint > ${t.level + 1}. szint (${upState.cost}g)`,
          `${detail}<br/><span style="color:#79f298">${
            upState.status === 'max' ? 'Maximális szint elérve!' : '+25% erő, +10% tűzgyorsaság, +12% hatótáv!'
          }</span>`,
          t.typeId
        );
      }
    });
    this.el.btnRadialUpgrade.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
    this.el.btnRadialUpgrade.addEventListener('mouseleave', () => this.hideTooltip());

    this.el.btnRadialSell.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideTooltip();
      if (this.game) this.game.sellSelectedTower();
    });
    this.el.btnRadialSell.addEventListener('mouseenter', (e) => {
      const t = this.game?.selectedTower;
      if (!t) return;
      const val = this.game.getSellValue(t);
      this.showTooltip(e.clientX, e.clientY, `Eladás (+${val} Arany)`, 'Lebontja a tornyot és visszatéríti a költség 70%-át.');
    });
    this.el.btnRadialSell.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
    this.el.btnRadialSell.addEventListener('mouseleave', () => this.hideTooltip());

    // Célzási prioritás váltógomb a körmenüben
    this.el.btnRadialPrio.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideTooltip();
      if (this.game) this.game.cycleSelectedTowerPriority();
    });
    this.el.btnRadialPrio.addEventListener('mouseenter', (e) => {
      const t = this.game?.selectedTower;
      if (!t) return;
      const prioDesc = {
        first: 'Legelőrébb — a Söntéspulthoz legközelebbi vendég',
        weakness: 'Gyengeség — a torony italára gyenge (beolvasott) vendég',
        strongest: 'Legerősebb — a legnagyobb tűréshatárú vendég',
        closest: 'Legközelebb — a toronyhoz legközelebb álló vendég',
      };
      this.showTooltip(
        e.clientX,
        e.clientY,
        'Célzási prioritás váltása',
        `Aktuális: <strong>${prioDesc[t.targetPriority] || prioDesc.first}</strong><br/><span style="color:#ffe08a">Kattints a váltáshoz!</span>`
      );
    });
    this.el.btnRadialPrio.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
    this.el.btnRadialPrio.addEventListener('mouseleave', () => this.hideTooltip());

    // Bővíthető szobák jelzőtáblái: nap közben jelzi, hogy a termek a napok között nyithatók fel!
    for (const btn of [this.el.roomBadgeCellar, this.el.roomBadgeVip]) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.showBanner(
          'A szobák az Emeleti hálószoba Parafatabláján (2. fül) nyithatók meg a napok között!',
          'warn'
        );
      });
    }

    if (this.el.hudEventPill) {
      this.el.hudEventPill.addEventListener('mouseenter', (e) => {
        const ev = this.game?.activeEvent;
        if (!ev) return;
        this.showTooltip(
          e.clientX,
          e.clientY,
          `${ev.icon} ${ev.title} (${ev.diffLabel})`,
          ev.description
        );
      });
      this.el.hudEventPill.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      this.el.hudEventPill.addEventListener('mouseleave', () => this.hideTooltip());
    }

    this.el.btnTutSkip.addEventListener('click', () => this.finishTutorial(true));
    this.el.btnTutContinue.addEventListener('click', () => {
      if (this.tutorialStep === 'move_hero') {
        this.setTutorialStep('place_sorcsap');
      } else if (this.tutorialStep === 'place_sorcsap') {
        this.setTutorialStep('open_door');
      } else if (this.tutorialStep === 'open_door') {
        this.game?.beginNightShift();
      } else if (this.tutorialStep === 'guest_bars') {
        this.setTutorialStep('guest_weakness');
      } else if (this.tutorialStep === 'guest_weakness') {
        this.setTutorialStep('hirnev_bankruptcy');
      } else if (this.tutorialStep === 'hirnev_bankruptcy') {
        this.setTutorialStep('ready_battle');
      } else {
        this.finishTutorial(false);
      }
    });
  }

  // --- INTERAKTÍV 7 LÉPÉSES KOCSMÁROS OKTATÁS (AJTÓ, VENDÉG CSÍKOK, GYENGESÉGEK, HÍRNÉV & CSŐD) ---
  handleTutorialEvent(event, payload) {
    if (this.storage.isTutorialDone()) return;

    if (event === 'run_start') {
      this.tutorialTargetGuest = null;
      this.setTutorialStep('move_hero');
    } else if (event === 'hero_reached_pad' && this.tutorialStep === 'move_hero') {
      this.setTutorialStep('place_sorcsap');
    } else if (event === 'build_selected') {
      if (this.tutorialStep === 'move_hero' && payload === 'sorcsap') {
        this.setTutorialStep('place_sorcsap');
      } else {
        this.updateTutorialSpotlight();
      }
    } else if (event === 'tower_placed') {
      if (this.tutorialStep === 'move_hero' || this.tutorialStep === 'place_sorcsap') {
        this.setTutorialStep('open_door');
      }
    } else if (event === 'shift_started') {
      if (
        this.tutorialStep === 'move_hero' ||
        this.tutorialStep === 'place_sorcsap' ||
        this.tutorialStep === 'open_door'
      ) {
        // Az ajtó kinyílt — várjuk meg az első belépő vendéget, majd bekarikázzuk őt!
        this.setTutorialStep('wait_first_guest');
      }
    } else if (event === 'guest_in_view') {
      if (!this.storage.isTutorialDone() && this.tutorialStep !== 'guest_bars' && this.tutorialStep !== 'guest_weakness' && this.tutorialStep !== 'hirnev_bankruptcy' && this.tutorialStep !== 'ready_battle') {
        this.tutorialTargetGuest = payload || this.game?.getActiveTutorialGuest() || null;
        this.setTutorialStep('guest_bars');
      }
    }
  }

  setTutorialStep(step) {
    this.tutorialStep = step;
    if (!step) {
      this.el.tutLayer.classList.add('hidden');
      this.el.tutCircle.classList.add('hidden');
      this.el.tutCircle.classList.remove('tag-below', 'danger-ring');
      this.game?.setTutorialPause(false);
      this.game?.setPadBeacon(null);
      return;
    }

    // Átmeneti várakozás, amíg az ajtónyitás után az első vendég belép a terembe
    if (step === 'wait_first_guest') {
      this.el.tutLayer.classList.add('hidden');
      this.el.tutCircle.classList.add('hidden');
      this.el.tutCircle.classList.remove('tag-below', 'danger-ring');
      this.game?.setTutorialPause(false);
      this.game?.setPadBeacon(null);
      return;
    }

    this.el.tutLayer.classList.remove('hidden');
    this.el.tutActions.classList.add('hidden');
    this.el.tutCircle.classList.remove('tag-below', 'danger-ring');

    const setChecklist = (items) => {
      this.el.tutChecklist.innerHTML = items.map((txt) => `<li>${txt}</li>`).join('');
    };

    const sorCost = this.getEffectiveTowerCost('sorcsap');

    if (step === 'move_hero') {
      this.game?.setTutorialPause(false);
      this.el.tutStepBadge.textContent = '1 / 7';
      this.el.tutTitle.textContent = 'OKTATÓ MÓD: AZ ÖREG KOCSMÁROS ESTÉJE';
      setChecklist([
        'Mozogj a Kocsmárossal a [W][A][S][D] gombokkal!',
        'Sétálj a kijelölt ragyogó építési helyhez!',
      ]);
      this.el.tutBody.innerHTML =
        'Ide figyelj! <strong>Évtizedek óta én vezetem ezt a kis kocsmát</strong>, de az erőm már fogytán — mielőtt átadom a stafétát, megmutatom az alapokat! Mozogj velem a <strong>[W][A][S][D]</strong> gombokkal a ragyogó padlólaphoz: az arany <strong>Házigazda Aurám</strong> felgyorsítja a közeli italtornyokat!';
      this.el.tutCircleTag.textContent = 'Menj ide!';
      this.el.tutActions.classList.remove('hidden');
      this.el.btnTutContinue.textContent = 'Tovább ➔';
      this.game?.setPadBeacon(this.game.getRecommendedTutorialPad());
    } else if (step === 'place_sorcsap') {
      this.game?.setTutorialPause(false);
      this.el.tutStepBadge.textContent = '2 / 7';
      this.el.tutTitle.textContent = 'OKTATÓ MÓD: AZ EGYETLEN SÖRÁGYÚ';
      setChecklist([
        `Válaszd ki lent a Sörágyú (${sorCost} Arany) kártyát!`,
        'Helyezd le a ragyogó padlólapra! (Oktatásban max. 1 torony!)',
      ]);
      this.el.tutBody.innerHTML =
        `Szép munka! Válaszd ki lent a <strong>Sörágyú (${sorCost}g)</strong> kártyát, és helyezd le a padlólapra! Az oktató estén <strong>csak 1 Sörágyút</strong> tudunk lerakni — nézzük meg, mire képes az öreg szerkezet!`;
      this.el.tutCircleTag.textContent = 'Sörágyú!';
      this.game?.setPadBeacon(this.game.getRecommendedTutorialPad());
    } else if (step === 'open_door') {
      this.game?.setTutorialPause(false);
      this.el.tutStepBadge.textContent = '3 / 7';
      this.el.tutTitle.textContent = 'OKTATÓ MÓD: KOCSMA MEGNYITÁSA';
      setChecklist([
        'Minden nap zárt ajtóval indul — addig szabadon építkezhetsz!',
        'Sétálj a bekarikázott BEJÁRAT ajtóhoz és nyomj [E]-t a nyitáshoz!',
      ]);
      this.el.tutBody.innerHTML =
        'Áll az egyetlen Sörágyúnk! Minden este <strong>zárt kocsmaajtóval</strong> indul, hogy nyugodtan elrendezd a tornyokat. Most <strong>sétálj a bekarikázott BEJÁRAT ajtóhoz és nyomj [E]-t</strong> a nyitáshoz (vagy kattints a gombra)!';
      this.el.tutCircleTag.textContent = 'BEJÁRAT [E]!';
      this.el.tutActions.classList.remove('hidden');
      this.el.btnTutContinue.textContent = 'Kocsma kinyitása (18:00) ➔';
      this.game?.setPadBeacon(null);
    } else if (step === 'guest_bars') {
      this.game?.setTutorialPause(true);
      this.el.tutStepBadge.textContent = '4 / 7';
      this.el.tutTitle.textContent = 'OKTATÓ MÓD: ALKOHOL TŰRÉS & KISZOLGÁLTSÁG';
      setChecklist([
        'Felső (kék) csík: Tűréshatár — a vendég alkohol tűrése!',
        'Alsó (arany) csík: Kiszolgáltság — 100%-nál boldogan fizet és távozik!',
      ]);
      this.el.tutBody.innerHTML =
        'Megjött az első vendég! Nézd meg a feje feletti <strong>két csíkot</strong>:<br/>• A <strong>FELSŐ (kék) csík a Tűréshatár (alkohol tűrés)</strong> — amíg ez nem nullázódik le, a sima italok először ezt bontják!<br/>• Az <strong>ALSÓ (arany) csík a Kiszolgáltság</strong> — amint eléri a 100%-ot, a vendég vidáman <strong>Aranyat</strong> fizet és kisétál!';
      this.el.tutCircleTag.textContent = 'Felső = Alkohol tűrés!';
      this.el.tutActions.classList.remove('hidden');
      this.el.btnTutContinue.textContent = 'Értem, tovább! ➔';
      this.game?.setPadBeacon(null);
    } else if (step === 'guest_weakness') {
      this.game?.setTutorialPause(true);
      this.el.tutStepBadge.textContent = '5 / 7';
      this.el.tutTitle.textContent = 'OKTATÓ MÓD: ITALGYENGESÉGEK (?)';
      setChecklist([
        'Minden vendégnek van egy rejtett italgyengesége (?).',
        'A gyengeség-ital azonnal átüti a kék Alkohol tűrés csíkot!',
      ]);
      this.el.tutBody.innerHTML =
        'Látod a <strong>(?) jelet</strong> a vendég feje fölött? Minden vendégtípus gyenge egy bizonyos italra (pl. Melós → <strong>Pálinka</strong>, Hölgy → <strong>Koktél</strong>, Úriember → <strong>Rum</strong>)! A gyengesége <strong>azonnal átugorja a felső kék Tűréshatárt</strong>, és ugyanazzal a hatásfokkal egyből a Kiszolgáltság csíkját tölti! Később a <strong>Rendelésfelvevő pult</strong> felfedi a ? ikont, és vigyázz: egyes vendégek bizonyos italoknak <strong>erősen ellenállnak (-75%)</strong>, a sört pedig 3 nap után megszokják!';
      this.el.tutCircleTag.textContent = 'Gyengeség (?)';
      this.el.tutActions.classList.remove('hidden');
      this.el.btnTutContinue.textContent = 'Tovább ➔';
      this.game?.setPadBeacon(null);
    } else if (step === 'hirnev_bankruptcy') {
      this.game?.setTutorialPause(true);
      this.el.tutStepBadge.textContent = '6 / 7';
      this.el.tutTitle.textContent = 'OKTATÓ MÓD: HÍRNÉV ÉS CSŐD';
      setChecklist([
        'Józan vendég a pultnál → Hírnév-veszteség!',
        'Ha a HÍRNÉV 0-ra csökken → bezár a kocsma és ÚJ KOCSMÁT kell nyitnod!',
      ]);
      this.el.tutBody.innerHTML =
        'Figyelj a bal felső <strong>HÍRNÉV</strong> jelvényre — ez egyszerre a kocsmád élete és fejlesztési valutája! Ha egy vendég <strong>józanul eléri a Söntéspultot</strong>, dühös beszólással Hírnevet visz el. <strong>Ha a Hírneved 0-ra (vagy alá) csökken, csődbe megy a kocsma és ÚJ KOCSMÁT KELL NYITNOD az 1. Naptól!</strong> (Ilyenkor a megmaradt <strong>Tapasztalatodból</strong> örökre erősítheted a Kocsmárost!)';
      this.el.tutCircleTag.textContent = 'HÍRNÉV = ÉLET!';
      this.el.tutCircle.classList.add('tag-below', 'danger-ring');
      this.el.tutActions.classList.remove('hidden');
      this.el.btnTutContinue.textContent = 'Tovább ➔';
      this.game?.setPadBeacon(null);
    } else if (step === 'ready_battle') {
      this.game?.setTutorialPause(true);
      this.el.tutStepBadge.textContent = '7 / 7';
      this.el.tutTitle.textContent = 'OKTATÓ MÓD: KEZDŐDJÉK AZ ESTE!';
      setChecklist([
        'Állj a Sörágyú közelében a Házigazda Auráddal!',
        'Szolgáld ki a betérő vendégeket, ameddig bírod!',
      ]);
      this.el.tutBody.innerHTML =
        'Minden műszak <strong>18:00-tól 04:00-ig</strong> tart! Állj a Sörágyú közelében a <strong>Házigazda Auráddal</strong>, és nézzük meg, meddig bírja ma este az öreg kocsma!';
      this.el.tutCircleTag.textContent = '18:00 → 04:00';
      this.el.tutCircle.classList.add('tag-below');
      this.el.tutActions.classList.remove('hidden');
      this.el.btnTutContinue.textContent = 'Kezdődjék az este! 🍺';
      this.game?.setPadBeacon(null);
    }

    this.updateTutorialSpotlight();
  }

  updateTutorialSpotlight() {
    if (!this.tutorialStep || this.tutorialStep === 'wait_first_guest' || !this.game) return;

    let cx = null;
    let cy = null;
    let size = 104;

    if (this.tutorialStep === 'move_hero') {
      const pad = this.game.getRecommendedTutorialPad();
      if (pad) {
        const p = this.game.projectToScreen(pad.x, 0.2, pad.z);
        cx = p.x;
        cy = p.y;
        size = 98;
      }
    } else if (this.tutorialStep === 'place_sorcsap') {
      if (this.game.selectedBuildType === 'sorcsap') {
        const pad = this.game.getRecommendedTutorialPad();
        if (pad) {
          const p = this.game.projectToScreen(pad.x, 0.2, pad.z);
          cx = p.x;
          cy = p.y;
          size = 98;
          this.el.tutCircleTag.textContent = 'Építs ide!';
        }
      } else {
        const card = this.buildCardEls.get('sorcsap');
        if (card) {
          const r = card.getBoundingClientRect();
          cx = r.left + r.width / 2;
          cy = r.top + r.height / 2;
          size = 108;
          this.el.tutCircleTag.textContent = 'Sörágyú!';
        }
      }
    } else if (this.tutorialStep === 'open_door') {
      const fd = this.game.env?.frontDoor;
      if (fd?.labelPos) {
        const p = this.game.projectToScreen(fd.labelPos.x, 1.4, fd.labelPos.z);
        cx = p.x;
        cy = p.y;
        size = 128;
      }
    } else if (this.tutorialStep === 'guest_bars') {
      const g =
        (this.tutorialTargetGuest && this.tutorialTargetGuest.state === 'walking'
          ? this.tutorialTargetGuest
          : this.game.getActiveTutorialGuest()) || null;
      if (g) {
        this.tutorialTargetGuest = g;
        const p = this.game.projectToScreen(g.mesh.position.x, 1.65, g.mesh.position.z);
        cx = p.x;
        cy = p.y;
        size = 142;
      }
    } else if (this.tutorialStep === 'guest_weakness') {
      const g =
        (this.tutorialTargetGuest && this.tutorialTargetGuest.state === 'walking'
          ? this.tutorialTargetGuest
          : this.game.getActiveTutorialGuest()) || null;
      if (g) {
        this.tutorialTargetGuest = g;
        const p = this.game.projectToScreen(g.mesh.position.x, 2.35, g.mesh.position.z);
        cx = p.x;
        cy = p.y;
        size = 112;
      }
    } else if (this.tutorialStep === 'hirnev_bankruptcy') {
      const badgeEl = this.el.btnSkillTree || document.getElementById('hud-hirnev');
      if (badgeEl) {
        const r = badgeEl.getBoundingClientRect();
        cx = r.left + r.width / 2;
        cy = r.top + r.height / 2;
        size = Math.max(r.width + 24, 114);
      }
    } else if (this.tutorialStep === 'ready_battle') {
      const clockEl = document.querySelector('.hud-wave-plaque') || this.el.hudClock;
      if (clockEl) {
        const r = clockEl.getBoundingClientRect();
        cx = r.left + r.width / 2;
        cy = r.top + r.height / 2;
        size = Math.max(r.width + 18, 128);
      }
    }

    if (cx !== null && cy !== null) {
      this.el.tutCircle.classList.remove('hidden');
      this.el.tutCircle.style.width = `${size}px`;
      this.el.tutCircle.style.height = `${size}px`;
      this.el.tutCircle.style.transform = `translate3d(${Math.round(cx - size / 2)}px, ${Math.round(
        cy - size / 2
      )}px, 0)`;
    } else {
      this.el.tutCircle.classList.add('hidden');
    }
  }

  finishTutorial(wasSkipped = false) {
    this.storage.setTutorialDone(true);
    this.setTutorialStep(null);
    if (wasSkipped) {
      this.game?.cancelTutorialScript();
      this.refreshHUD();
    }
    if (wasSkipped && this.game && !this.game.shiftActive && this.game.waitingDoorOpen) {
      this.showBanner('Oktatás kihagyva — szabadon építhetsz tornyokat, majd nyisd ki a BEJÁRAT ajtót [E]-vel!', 'gold');
    }
  }

  resetGameFromZero() {
    this.sfx.playPageFlip();
    this.el.resetSaveModal?.classList.add('hidden');
    this.el.mainMenu.classList.add('hidden');
    this.el.skillModal.classList.add('hidden');
    this.el.handbookModal.classList.add('hidden');
    this.el.newTavernModal.classList.add('hidden');
    this.el.bankModal?.classList.add('hidden');
    this.el.bankruptcyModal.classList.add('hidden');
    this.el.legacyCinematicModal?.classList.add('hidden');
    this.el.upstairsHud.classList.add('hidden');
    this.el.upstairsWorldLayer.classList.add('hidden');
    this.setTutorialStep(null);
    this.hideSleepOverlay();
    this.storage.resetAll();
    this.game?.returnToMainMenu();
    this.game?.applyRoomUnlocks(true);
    this.rebuildBuildCardsUI();
    this.refreshMainMenuStats();
    this.openWorldMap();
  }

  refreshMainMenuStats() {
    const day = this.storage.getCurrentDay();
    const reg = getLocalizedRegion(this.storage.getRegion());
    const needsPick = this.storage.needsRegionPick();
    const hasProgress = this.storage.hasSavedProgress();
    const lang = getLanguage();
    if (this.el.menuRegionBadge) {
      this.el.menuRegionBadge.textContent = needsPick
        ? t('menu.region.pick')
        : t('menu.region.active', { name: reg.name.toUpperCase(), diff: reg.difficultyLabel });
    }
    if (this.el.menuDay) this.el.menuDay.textContent = lang === 'en' ? `Day ${day}` : `${day}. nap`;
    if (this.el.menuXp) this.el.menuXp.textContent = `${this.storage.getXp()} XP`;
    this.el.menuHirnev.textContent = this.storage.getHirnev();
    if (this.el.menuBestDay) {
      this.el.menuBestDay.textContent = this.storage.data.bestDay || this.storage.data.bestWave || 0;
    }
    this.el.menuServed.textContent = this.storage.data.totalServed;
    this.el.btnStartRun.textContent = needsPick
      ? t('menu.btn.startNew')
      : t('menu.btn.continue', { day });
    if (this.el.btnMenuHandbook) {
      const xp = this.storage.getXp();
      this.el.btnMenuHandbook.textContent = `📖 ${t('menu.btn.handbook', { xp })}`;
    }
    if (this.el.btnMenuSkills) {
      this.el.btnMenuSkills.classList.toggle('hidden', !hasProgress);
    }
    if (this.el.btnNewGameZero) {
      this.el.btnNewGameZero.classList.toggle('hidden', !hasProgress);
    }
  }

  // --- BEÁLLÍTÁSOK (6 FÜL: Játékmenet & Nyelv, Grafika, Hang, UI, Irányítás, Mentés) ---
  applySettings(data, changedKey = '*') {
    if (!data) return;
    const lang = data.language === 'en' ? 'en' : 'hu';

    // 1. Nyelv & statikus fordítás
    if (this.el.btnMenuLangHu) this.el.btnMenuLangHu.classList.toggle('active', lang === 'hu');
    if (this.el.btnMenuLangEn) this.el.btnMenuLangEn.classList.toggle('active', lang === 'en');
    applyStaticI18n(document);
    this.refreshMainMenuStats();

    // 2. HUD méretezés & Magas kontraszt
    const scale = Number(data.hudScale || 1.0);
    document.documentElement.style.setProperty('--hud-scale', String(scale));
    document.body.classList.toggle('hud-scale-sm', scale < 0.95);
    document.body.classList.toggle('hud-scale-lg', scale > 1.05);
    document.body.classList.toggle('high-contrast', Boolean(data.highContrast));

    // 3. FPS kijelző & Skill leírás mód szinkron
    if (this.el.fpsBadge) {
      this.el.fpsBadge.classList.toggle('hidden', !data.showFps);
    }
    if (changedKey === '*' || changedKey === 'skillDetailsMode') {
      const alwaysExpand = data.skillDetailsMode === 'expanded';
      this.skillDetailsExpanded = alwaysExpand;
      this.handbookDetailsExpanded = alwaysExpand;
      this.towerDrawerDetailsExpanded = alwaysExpand;
      if (this.el.skillModal && !this.el.skillModal.classList.contains('hidden')) {
        const curNode = SKILL_TREE_NODES.find((n) => n.id === this.selectedSkillId);
        if (curNode) this.renderSkillDetail(curNode);
      }
      if (this.el.handbookModal && !this.el.handbookModal.classList.contains('hidden')) {
        const curHb = SKILL_TREE_NODES.find((n) => n.id === this.selectedHandbookSkillId);
        if (curHb) this.renderHandbookDetail(curHb);
      }
      if (this.game?.selectedTower && this.game.selectedTower.kind === 'turret') {
        this.renderTowerUpgradeDrawer(this.game.selectedTower);
      }
    }

    // 4. Némítás gomb szinkronja a Szünet menüben
    if (this.el.btnMute) {
      this.el.btnMute.textContent = data.muted
        ? lang === 'en' ? 'Audio: Muted' : 'Hang: Néma'
        : lang === 'en' ? 'Audio: On' : 'Hang: Be';
      this.el.btnMute.classList.toggle('active-toggle', Boolean(data.muted));
    }

    if (this.el.settingsModal && !this.el.settingsModal.classList.contains('hidden')) {
      this.renderSettingsModal();
    }
    if (this.el.worldMapModal && !this.el.worldMapModal.classList.contains('hidden')) {
      this.renderWorldMap();
    }
    if (changedKey === 'language' && this.game) {
      this.refreshHUD();
    }
  }

  updateFpsDisplay(fps) {
    if (!this.el.fpsBadge || this.el.fpsBadge.classList.contains('hidden')) return;
    this.el.fpsBadge.textContent = `${fps} FPS`;
    this.el.fpsBadge.classList.toggle('fps-low', fps < 35);
    this.el.fpsBadge.classList.toggle('fps-mid', fps >= 35 && fps < 52);
  }

  cancelKeyRebind() {
    this.rebindingAction = null;
    if (this.game) this.game.isRebindingKey = false;
  }

  openSettingsModal(options = {}) {
    if (!this.el.settingsModal) return;
    this.sfx.playClick();
    this.hideTooltip();
    this._settingsReturnToPause = Boolean(options.returnToPause);
    if (this.game && this.game.mode === 'playing') {
      if (!this._settingsReturnToPause) {
        this._wasPausedBeforeSettings = this.game.paused;
        this.game.setPaused(true);
      }
    } else if (this.game && this.game.mode === 'upstairs') {
      this.game.setUpstairsModalOpen(true);
    }
    if (this.el.settingsRunActions) {
      this.el.settingsRunActions.classList.toggle('hidden', this.game?.mode !== 'playing');
    }
    this.el.settingsModal.classList.remove('hidden');
    this.renderSettingsModal();
    this.refreshHUD();
  }

  closeSettingsModal() {
    if (!this.el.settingsModal || this.el.settingsModal.classList.contains('hidden')) return;
    this.cancelKeyRebind();
    this.el.settingsModal.classList.add('hidden');
    if (this._settingsReturnToPause) {
      this._settingsReturnToPause = false;
      this.el.pauseMenuModal.classList.remove('hidden');
      return;
    }
    if (this.game && this.game.mode === 'playing') {
      if (!this._wasPausedBeforeSettings) this.game.setPaused(false);
    } else if (this.game && this.game.mode === 'upstairs') {
      const anyOther =
        !this.el.skillModal.classList.contains('hidden') ||
        !this.el.handbookModal.classList.contains('hidden') ||
        !this.el.newTavernModal.classList.contains('hidden') ||
        (this.el.bankModal && !this.el.bankModal.classList.contains('hidden'));
      this.game.setUpstairsModalOpen(anyOther);
    }
    this.refreshHUD();
  }

  renderSettingsModal() {
    if (!this.el.settingsBody || !this.settings) return;
    const d = this.settings.data;
    const lang = getLanguage();

    for (const tabBtn of this.el.settingsTabs || []) {
      tabBtn.classList.toggle('active', tabBtn.dataset.settingsTab === this.activeSettingsTab);
    }

    const seg = (key, curVal, opts) => `
      <div class="set-seg-group" data-set-seg="${key}">
        ${opts
          .map(
            (o) =>
              `<button class="set-seg-btn ${String(curVal) === String(o.val) ? 'active' : ''}" data-val="${o.val}">${o.label}</button>`
          )
          .join('')}
      </div>`;

    const tog = (key, checked) => `
      <button class="set-toggle ${checked ? 'is-on' : ''}" data-set-toggle="${key}" aria-pressed="${checked}">
        <span class="set-toggle-knob"></span>
        <span class="set-toggle-txt">${checked ? t('opt.on') : t('opt.off')}</span>
      </button>`;

    const slider = (key, val, min, max, step, fmt = (v) => `${Math.round(v * 100)}%`) => `
      <div class="set-slider-wrap">
        <input type="range" class="set-slider" data-set-slider="${key}" min="${min}" max="${max}" step="${step}" value="${val}" />
        <strong class="set-slider-val">${fmt(val)}</strong>
      </div>`;

    const row = (labelKey, descKey, controlHtml) => `
      <div class="set-row">
        <div class="set-row-info">
          <div class="set-row-label">${t(labelKey)}</div>
          ${descKey ? `<div class="set-row-desc">${t(descKey)}</div>` : ''}
        </div>
        <div class="set-row-ctrl">${controlHtml}</div>
      </div>`;

    let html = '';

    if (this.activeSettingsTab === 'gameplay') {
      html = `
        <div class="set-section-title">${t('set.sec.lang')}</div>
        ${row(
          'set.lang.label',
          'set.lang.desc',
          seg('language', d.language, [
            { val: 'hu', label: '🇭🇺 Magyar' },
            { val: 'en', label: '🇬🇧 English' },
          ])
        )}
        <div class="set-section-title">${t('set.sec.qol')}</div>
        ${row('set.autoPauseBlur.label', 'set.autoPauseBlur.desc', tog('autoPauseOnBlur', d.autoPauseOnBlur))}
        ${row(
          'set.lowRepPause.label',
          'set.lowRepPause.desc',
          seg('lowRepAutoPause', d.lowRepAutoPause, [
            { val: 0, label: t('opt.off') },
            { val: 5, label: '≤ 5' },
            { val: 10, label: '≤ 10' },
          ])
        )}
        ${row('set.confirmSell.label', 'set.confirmSell.desc', tog('confirmSellTier3', d.confirmSellTier3))}
        ${row('set.rememberSpeed.label', 'set.rememberSpeed.desc', tog('rememberSpeed', d.rememberSpeed))}
        ${row('set.contBuild.label', 'set.contBuild.desc', tog('continuousBuild', d.continuousBuild))}
      `;
    } else if (this.activeSettingsTab === 'graphics') {
      const isFs = Boolean(document.fullscreenElement);
      html = `
        <div class="set-section-title">${t('set.sec.gfx')}</div>
        ${row(
          'set.preset.label',
          'set.preset.desc',
          seg('qualityPreset', d.qualityPreset, [
            { val: 'low', label: t('opt.low') },
            { val: 'medium', label: t('opt.med') },
            { val: 'high', label: t('opt.high') },
          ])
        )}
        ${row(
          'set.pixelRatio.label',
          'set.pixelRatio.desc',
          seg('pixelRatio', d.pixelRatio, [
            { val: 0.75, label: '75%' },
            { val: 1, label: '100%' },
            { val: 1.25, label: '125%' },
            { val: 1.5, label: '150%' },
          ])
        )}
        ${row(
          'set.shadows.label',
          'set.shadows.desc',
          seg('shadows', d.shadows, [
            { val: 'off', label: t('opt.off') },
            { val: 'low', label: t('opt.low') },
            { val: 'high', label: t('opt.high') },
          ])
        )}
        ${row(
          'set.particles.label',
          'set.particles.desc',
          seg('particles', d.particles, [
            { val: 'low', label: t('opt.few') },
            { val: 'normal', label: t('opt.normal') },
            { val: 'high', label: t('opt.many') },
          ])
        )}
        ${row(
          'set.shake.label',
          'set.shake.desc',
          seg('screenShake', d.screenShake, [
            { val: 'off', label: t('opt.off') },
            { val: 'mild', label: t('opt.mild') },
            { val: 'full', label: t('opt.full') },
          ])
        )}
        ${row('set.fps.label', 'set.fps.desc', tog('showFps', d.showFps))}
        ${row(
          'set.fullscreen.label',
          'set.fullscreen.desc',
          `<button id="btn-set-fullscreen" class="iron-btn set-act-btn">${isFs ? t('set.fullscreen.exit') : t('set.fullscreen.enter')}</button>`
        )}
      `;
    } else if (this.activeSettingsTab === 'audio') {
      html = `
        <div class="set-section-title">${t('set.sec.audio')}</div>
        ${row('set.mute.label', 'set.mute.desc', tog('muted', d.muted))}
        ${row('set.masterVol.label', null, slider('masterVolume', d.masterVolume, 0, 1, 0.05))}
        ${row('set.combatVol.label', 'set.combatVol.desc', slider('combatVolume', d.combatVolume, 0, 1, 0.05))}
        ${row('set.uiVol.label', 'set.uiVol.desc', slider('uiVolume', d.uiVolume, 0, 1, 0.05))}
        ${row('set.alertVol.label', 'set.alertVol.desc', slider('alertVolume', d.alertVolume, 0, 1, 0.05))}
        ${row('set.muteBg.label', 'set.muteBg.desc', tog('muteInBackground', d.muteInBackground))}
      `;
    } else if (this.activeSettingsTab === 'ui') {
      html = `
        <div class="set-section-title">${t('set.sec.ui')}</div>
        ${row(
          'set.hudScale.label',
          'set.hudScale.desc',
          seg('hudScale', d.hudScale, [
            { val: 0.85, label: t('opt.small') },
            { val: 1, label: t('opt.normal') },
            { val: 1.15, label: t('opt.large') },
          ])
        )}
        ${row(
          'set.floatText.label',
          'set.floatText.desc',
          seg('floatingTextMode', d.floatingTextMode, [
            { val: 'all', label: t('opt.all') },
            { val: 'important', label: t('opt.important') },
            { val: 'off', label: t('opt.off') },
          ])
        )}
        ${row('set.insults.label', 'set.insults.desc', tog('showInsults', d.showInsults))}
        ${row(
          'set.rangeRings.label',
          'set.rangeRings.desc',
          seg('rangeRingsMode', d.rangeRingsMode, [
            { val: 'selected', label: t('opt.selected') },
            { val: 'build', label: t('opt.buildAll') },
            { val: 'always', label: t('opt.alwaysFaint') },
          ])
        )}
        ${row(
          'set.guestBars.label',
          'set.guestBars.desc',
          seg('guestBarsMode', d.guestBarsMode, [
            { val: 'always', label: t('opt.always') },
            { val: 'damaged', label: t('opt.damaged') },
          ])
        )}
        ${row(
          'set.skillDetails.label',
          'set.skillDetails.desc',
          seg('skillDetailsMode', d.skillDetailsMode || 'collapsed', [
            { val: 'collapsed', label: t('opt.skillCollapsed') },
            { val: 'expanded', label: t('opt.skillExpanded') },
          ])
        )}
        ${row('set.contrast.label', 'set.contrast.desc', tog('highContrast', d.highContrast))}
      `;
    } else if (this.activeSettingsTab === 'controls') {
      const keyRows = KEYBIND_ORDER.map((act) => {
        const isListening = this.rebindingAction === act;
        const label = formatKeyCode(this.settings.getKeybind(act), lang);
        return `
          <div class="set-key-row">
            <span class="set-key-name">${t(`key.${act}`)}</span>
            <button class="set-key-btn ${isListening ? 'listening' : ''}" data-rebind="${act}">
              ${isListening ? t('set.keys.press') : label}
            </button>
          </div>
        `;
      }).join('');
      html = `
        <div class="set-section-title">${t('set.sec.cam')}</div>
        ${row('set.panSens.label', null, slider('panSensitivity', d.panSensitivity, 0.5, 2.0, 0.1, (v) => `${Number(v).toFixed(1)}×`))}
        ${row('set.zoomSpd.label', null, slider('zoomSpeed', d.zoomSpeed, 0.5, 2.0, 0.1, (v) => `${Number(v).toFixed(1)}×`))}
        ${row('set.invertZoom.label', 'set.invertZoom.desc', tog('invertZoom', d.invertZoom))}
        ${row('set.defFollow.label', 'set.defFollow.desc', tog('defaultCameraFollow', d.defaultCameraFollow))}
        <div class="set-section-title set-keys-head">
          <span>${t('set.sec.keys')}</span>
          <button id="btn-set-reset-keys" class="iron-btn set-mini-btn">${t('set.keys.reset')}</button>
        </div>
        <div class="set-keys-grid">${keyRows}</div>
      `;
    } else if (this.activeSettingsTab === 'save') {
      html = `
        <div class="set-section-title">${t('set.sec.save')}</div>
        ${row(
          'set.export.label',
          'set.export.desc',
          `<div class="set-btn-pair">
            <button id="btn-save-copy" class="iron-btn primary-btn set-act-btn">${t('set.export.copy')}</button>
            <button id="btn-save-dl" class="iron-btn set-act-btn">${t('set.export.dl')}</button>
          </div>`
        )}
        <div class="set-import-box">
          <div class="set-row-label">${t('set.import.label')}</div>
          <div class="set-row-desc">${t('set.import.desc')}</div>
          <textarea id="set-import-textarea" class="set-import-ta" rows="3" placeholder="${t('set.import.placeholder')}"></textarea>
          <div class="set-btn-pair">
            <button id="btn-save-import" class="iron-btn primary-btn set-act-btn">${t('set.import.btn')}</button>
            <label class="iron-btn set-act-btn set-file-lbl">
              ${t('set.import.file')}
              <input id="set-import-file" type="file" accept=".json,application/json,text/plain" hidden />
            </label>
          </div>
          <div id="set-save-status" class="set-save-status"></div>
        </div>
        <div class="set-section-title">${t('set.sec.danger')}</div>
        ${row(
          'set.resetSet.label',
          'set.resetSet.desc',
          `<button id="btn-reset-settings" class="iron-btn set-act-btn">${t('set.resetSet.btn')}</button>`
        )}
        ${row(
          'set.wipe.label',
          'set.wipe.desc',
          `<button id="btn-set-wipe-save" class="iron-btn danger-btn set-act-btn">${t('set.wipe.btn')}</button>`
        )}
      `;
    }

    this.el.settingsBody.innerHTML = html;

    // Eseménykezelők bekötése
    for (const grp of this.el.settingsBody.querySelectorAll('[data-set-seg]')) {
      const key = grp.dataset.setSeg;
      for (const btn of grp.querySelectorAll('[data-val]')) {
        btn.addEventListener('click', () => {
          this.sfx.playClick();
          const raw = btn.dataset.val;
          if (key === 'qualityPreset') {
            this.settings.applyQualityPreset(raw);
            return;
          }
          const numKeys = new Set(['lowRepAutoPause', 'pixelRatio', 'hudScale']);
          this.settings.set(key, numKeys.has(key) ? Number(raw) : raw);
        });
      }
    }

    for (const btn of this.el.settingsBody.querySelectorAll('[data-set-toggle]')) {
      const key = btn.dataset.setToggle;
      btn.addEventListener('click', () => {
        this.sfx.playClick();
        this.settings.set(key, !this.settings.get(key));
      });
    }

    for (const inp of this.el.settingsBody.querySelectorAll('[data-set-slider]')) {
      const key = inp.dataset.setSlider;
      inp.addEventListener('input', () => {
        const val = Number(inp.value);
        const valEl = inp.parentElement?.querySelector('.set-slider-val');
        if (valEl) {
          valEl.textContent =
            key === 'panSensitivity' || key === 'zoomSpeed'
              ? `${val.toFixed(1)}×`
              : `${Math.round(val * 100)}%`;
        }
        this.settings.set(key, val);
      });
    }

    for (const btn of this.el.settingsBody.querySelectorAll('[data-rebind]')) {
      btn.addEventListener('click', () => {
        this.sfx.playClick();
        this.rebindingAction = btn.dataset.rebind;
        if (this.game) this.game.isRebindingKey = true;
        this.renderSettingsModal();
      });
    }

    this.el.settingsBody.querySelector('#btn-set-reset-keys')?.addEventListener('click', () => {
      this.sfx.playClick();
      this.cancelKeyRebind();
      this.settings.resetKeybinds();
      this.renderSettingsModal();
    });

    this.el.settingsBody.querySelector('#btn-set-fullscreen')?.addEventListener('click', () => {
      this.sfx.playClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
      setTimeout(() => this.renderSettingsModal(), 180);
    });

    const statusEl = this.el.settingsBody.querySelector('#set-save-status');
    const setStatus = (msg, ok = true) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = `set-save-status ${ok ? 'ok' : 'err'}`;
    };

    this.el.settingsBody.querySelector('#btn-save-copy')?.addEventListener('click', async () => {
      this.sfx.playClick();
      const raw = this.storage.exportSaveString();
      try {
        await navigator.clipboard.writeText(raw);
        setStatus(lang === 'en' ? '✓ Save copied to clipboard!' : '✓ Mentés vágólapra másolva!', true);
      } catch {
        const ta = this.el.settingsBody.querySelector('#set-import-textarea');
        if (ta) {
          ta.value = raw;
          ta.select();
        }
        setStatus(lang === 'en' ? 'Copy the code from the box above.' : 'Másold ki a kódot a fenti mezőből!', true);
      }
    });

    this.el.settingsBody.querySelector('#btn-save-dl')?.addEventListener('click', () => {
      this.sfx.playClick();
      const raw = this.storage.exportSaveString();
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `innkeeper-save-day${this.storage.getCurrentDay()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus(lang === 'en' ? '✓ Backup file downloaded!' : '✓ Mentésfájl letöltve!', true);
    });

    const doImport = (rawText) => {
      if (this.storage.importSaveString(rawText)) {
        this.sfx.playUpgrade();
        this.rebuildBuildCardsUI();
        this.refreshMainMenuStats();
        this.refreshUpstairsUI();
        this.game?.applyRoomUnlocks(true);
        this.refreshHUD();
        setStatus(lang === 'en' ? '✓ Save loaded successfully!' : '✓ Mentés sikeresen betöltve!', true);
      } else {
        this.sfx.playLeakWarn();
        setStatus(lang === 'en' ? '✕ Invalid save JSON!' : '✕ Érvénytelen mentés formátum!', false);
      }
    };

    this.el.settingsBody.querySelector('#btn-save-import')?.addEventListener('click', () => {
      const ta = this.el.settingsBody.querySelector('#set-import-textarea');
      doImport(ta?.value || '');
    });

    this.el.settingsBody.querySelector('#set-import-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => doImport(String(reader.result || ''));
      reader.readAsText(file);
    });

    this.el.settingsBody.querySelector('#btn-reset-settings')?.addEventListener('click', () => {
      this.sfx.playClick();
      this.settings.resetAll();
      this.renderSettingsModal();
    });

    this.el.settingsBody.querySelector('#btn-set-wipe-save')?.addEventListener('click', () => {
      this.sfx.playClick();
      this.closeSettingsModal();
      this.el.resetSaveModal?.classList.remove('hidden');
    });
  }

  refreshHUD() {
    if (!this.game) return;
    const day = this.game.currentDay || this.storage.getCurrentDay();
    const reg = getLocalizedRegion(this.storage.getRegion());
    const curHirnev = this.storage.getHirnev();
    const lang = getLanguage();
    this.el.gold.textContent = `${Math.floor(this.game.gold)}`;
    this.el.hirnev.textContent = `${curHirnev}`;
    if (this.el.hudBankVal) this.el.hudBankVal.textContent = `${this.storage.getBankBalance()}g`;
    if (this.el.btnSkillTree) {
      this.el.btnSkillTree.classList.toggle('low-hirnev', curHirnev <= 10);
    }
    if (this.el.hudDay) {
      this.el.hudDay.textContent =
        lang === 'en'
          ? `${reg.shortName.toUpperCase()} • DAY ${day}`
          : `${reg.shortName.toUpperCase()} • ${day}. NAP`;
    }
    if (this.el.hudClock) this.el.hudClock.textContent = this.game.getFormattedClock();
    if (this.el.hudPhase) this.el.hudPhase.textContent = this.game.getShiftPhaseLabel();
    this.renderShiftForecast();
    if (this.el.hudEventPill) {
      const ev = this.game.activeEvent;
      if (ev) {
        this.el.hudEventPill.classList.remove('hidden', 'ev-lvl-0', 'ev-lvl-1', 'ev-lvl-2', 'ev-lvl-3');
        this.el.hudEventPill.classList.add(`ev-lvl-${ev.lvl ?? 0}`);
        this.el.hudEventPill.innerHTML = `<span class="ev-ico">${ev.icon}</span> <strong>${ev.shortTitle}</strong> <span class="ev-diff-tag">${ev.diffLabel}</span>`;
      } else {
        this.el.hudEventPill.classList.add('hidden');
      }
    }
    if (this.el.shiftProgressFill) {
      const pct = Math.max(0, Math.min(100, (this.game.shiftTime / Math.max(1, this.game.shiftDuration)) * 100));
      this.el.shiftProgressFill.style.width = `${pct.toFixed(1)}%`;
    }
    if (this.el.btnAfterHoursUpstairs) {
      this.el.btnAfterHoursUpstairs.classList.toggle('hidden', !this.game.shiftAfterHours);
    }
    this.renderActiveBuffs();
    if (!this.el.slotModal.classList.contains('hidden')) {
      this.refreshSlotMachineUI();
    }
    if (this.el.bankModal && !this.el.bankModal.classList.contains('hidden')) {
      this.renderBankModal();
    }
    if (this.game.mode === 'upstairs') {
      this.refreshUpstairsUI();
    }

    this.el.btnPause.textContent = this.game.paused ? 'Szünet: Be' : 'Szünet: Ki';
    this.el.btnPause.classList.toggle('active-toggle', this.game.paused);
    if (this.el.btnCamFollow) {
      this.el.btnCamFollow.textContent = this.game.cameraFollow
        ? 'Kamerakövetés: Be [C]'
        : 'Kamerakövetés: Ki [C]';
      this.el.btnCamFollow.classList.toggle('active-toggle', !!this.game.cameraFollow);
    }
    if (this.el.btnCamOverview) {
      this.el.btnCamOverview.classList.toggle('active', !!this.game.overviewCamera);
    }
    const anyPauseModalOpen =
      !this.el.pauseMenuModal.classList.contains('hidden') ||
      !this.el.guestListModal.classList.contains('hidden') ||
      (this.el.bankModal && !this.el.bankModal.classList.contains('hidden')) ||
      (this.el.settingsModal && !this.el.settingsModal.classList.contains('hidden'));
    this.el.pausedPill.classList.toggle('hidden', !this.game.paused || anyPauseModalOpen);

    if (this.el.btnSpeedCycle) {
      const spd = this.game.speedMultiplier || 1;
      this.el.btnSpeedCycle.textContent = `${spd}x`;
      this.el.btnSpeedCycle.classList.toggle('fast-mode', spd > 1);
      this.el.btnSpeedCycle.classList.toggle('slow-mode', spd < 1);
    }
    if (this.el.btnHudPause) {
      this.el.btnHudPause.textContent = this.game.paused ? '▶' : '⏸';
      this.el.btnHudPause.classList.toggle('is-paused', !!this.game.paused);
    }

    this.el.skillNotifyDot.classList.add('hidden');

    const tutCapped = Boolean(this.game.isTutorialRun && this.game.towers.length >= 1);
    for (const [id, btn] of this.buildCardEls.entries()) {
      const cost = this.getEffectiveTowerCost(id);
      btn.classList.toggle('cant-afford', this.game.gold < cost);
      btn.classList.toggle('tutorial-locked-card', tutCapped);
    }

    if (this.game.selectedTower) {
      this.showInspector(this.game.selectedTower);
    }
    this.updateAbilities(this.game.abilityCooldowns);
  }

  // Csak azok a vendégek jelennek meg a Vendéglistában, akikkel már találkoztál a kocsmában!
  getAllGuests() {
    return Object.values(GUEST_TYPES).filter((g) => this.storage.isGuestDiscovered(g.id));
  }

  getTabGuests(tabKey = this.guestBookTab) {
    return this.getAllGuests().filter((g) => g.category === tabKey);
  }

  openGuestList() {
    if (this.game && this.game.mode === 'playing') {
      this._wasPausedBeforeGuests = this.game.paused;
      this.game.setPaused(true);
    }
    this.sfx.playPageFlip();
    // Ha az aktuális fülön még nincs felfedezett vendég, ugorjunk az első olyan fülre, ahol már van!
    if (this.getTabGuests(this.guestBookTab).length === 0) {
      const firstDiscovered = this.getAllGuests()[0];
      if (firstDiscovered && firstDiscovered.category) {
        this.guestBookTab = firstDiscovered.category;
      }
    }
    this.guestBookSpread = 0;
    this.renderGuestList();
    this.el.guestListModal.classList.remove('hidden');
    this.refreshHUD();
  }

  closeGuestList() {
    this.el.guestListModal.classList.add('hidden');
    if (this.game && this.game.mode === 'playing' && !this._wasPausedBeforeGuests) {
      this.game.setPaused(false);
    }
    this.refreshHUD();
  }

  buildGuestBookPageHtml(spec, waveSpec) {
    const weakKnown = this.storage.isWeaknessDiscovered(spec.id);
    const weakDrink = DRINK_TYPES[spec.weakness];
    const weakName = weakDrink?.name || spec.weakness;
    const inWaveCount = waveSpec?.counts?.[spec.id] || 0;
    const tolLabel =
      spec.toleranceLabel ||
      (spec.tolerance >= 30 ? 'Óriási' : spec.tolerance >= 14 ? 'Magas' : spec.tolerance >= 10 ? 'Közepes' : 'Alacsony');
    const spdLabel =
      spec.speedLabel ||
      (spec.speed >= 2.2 ? 'Gyors' : spec.speed >= 1.75 ? 'Közepes' : 'Lassú');
    const spdMult = (spec.speed / 1.85).toFixed(1);
    const rewardText = spec.hirnevBonus
      ? `${spec.goldReward} Arany • +${spec.hirnevBonus} Hírnév`
      : `${spec.goldReward} Arany`;
    const loreText = weakKnown ? spec.description : (spec.mysteryDescription || spec.description);

    const weaknessHtml = weakKnown
      ? `
        <div class="book-weakness-pill">
          ${getSvgIcon(spec.weakness)}
          <span>Gyengeség: ${weakName}</span>
        </div>
      `
      : `
        <div class="book-weakness-pill is-unknown" title="Fedd fel a vendég gyengeségét egy Rendelésfelvevő pulttal, majd szolgáld ki 100%-ra!">
          <span class="book-unknown-q">?</span>
          <div class="book-unknown-txt">
            <strong>Gyengeség: ?</strong>
            <small>Fedd fel pulttal, majd szolgáld ki!</small>
          </div>
        </div>
      `;

    const linkedSkillId = spec.triggerSkill || spec.counterSkill;
    let triggerNoteHtml = '';
    if (linkedSkillId) {
      const unlocked = this.storage.getSkillRank(linkedSkillId) > 0;
      triggerNoteHtml = unlocked
        ? `<div class="book-trigger-note is-known"><strong>Kocsma-hatás:</strong> ${spec.triggerHintKnown}</div>`
        : `<div class="book-trigger-note"><strong>Kocsma-hatás:</strong> ??? <em>(Figyeld a vendég beszólásait és a kocsma berendezését!)</em></div>`;
    }

    return `
      <div class="book-entry-header">
        <div class="book-entry-title">${spec.name}</div>
        <div class="book-entry-subtitle">${spec.subtitle || 'Kocsmai vendég'}</div>
        ${inWaveCount > 0 ? `<div class="book-wave-badge">${inWaveCount}× érkezik ma este (18:00–04:00)</div>` : ''}
      </div>

      <div class="book-entry-mid">
        <div class="book-portrait-stage">${getGuestPortraitHtml(spec)}</div>
        <div class="book-stats-card">
          <div class="book-stat-row">
            <span class="book-stat-ico">${getSvgIcon('sor')}</span>
            <div class="book-stat-txt">
              <span class="book-stat-k">Tűréshatár:</span>
              <span class="book-stat-v">${tolLabel} (${spec.tolerance} Sör)</span>
            </div>
          </div>
          <div class="book-stat-row">
            <span class="book-stat-ico">${getSvgIcon('speedRun')}</span>
            <div class="book-stat-txt">
              <span class="book-stat-k">Sebesség:</span>
              <span class="book-stat-v">${spdLabel} (${spdMult}x)</span>
            </div>
          </div>
          <div class="book-stat-row">
            <span class="book-stat-ico">${getSvgIcon('coinStack')}</span>
            <div class="book-stat-txt">
              <span class="book-stat-k">Fizetség:</span>
              <span class="book-stat-v">${rewardText}</span>
            </div>
          </div>
          <div class="book-stat-row">
            <span class="book-stat-ico">${getSvgIcon('hirnev')}</span>
            <div class="book-stat-txt">
              <span class="book-stat-k">Kiszökés büntetés:</span>
              <span class="book-stat-v" style="color:#a82020">-${spec.hirnevDamage || 4} Hírnév${spec.goldSteal ? ` • -${spec.goldSteal}g` : ''}</span>
            </div>
          </div>
          ${
            spec.resistDrink
              ? `<div class="book-stat-row">
                  <span class="book-stat-ico">${getSvgIcon(spec.resistDrink === 'sor' ? 'sor' : spec.resistDrink)}</span>
                  <div class="book-stat-txt">
                    <span class="book-stat-k">Erős ellenállás:</span>
                    <span class="book-stat-v" style="color:#a82020">${DRINK_TYPES[spec.resistDrink]?.name || spec.resistDrink} — -75% (pajzs nélkül -55%)</span>
                  </div>
                </div>`
              : ''
          }
          ${(() => {
            const adapt = this.storage.getGuestBeerAdaptation(spec.id);
            return adapt.resistPct > 0
              ? `<div class="book-stat-row">
                  <span class="book-stat-ico">${getSvgIcon('sor')}</span>
                  <div class="book-stat-txt">
                    <span class="book-stat-k">Sör-megszokás:</span>
                    <span class="book-stat-v" style="color:#b45309">-${adapt.resistPct}% Sör hatás (${adapt.daysSeen} napja jár ide!)</span>
                  </div>
                </div>`
              : '';
          })()}
        </div>
      </div>

      <p class="book-entry-lore">${loreText}</p>
      ${triggerNoteHtml}

      ${weaknessHtml}
    `;
  }

  buildGuestEmptyPageHtml(tabKey, waveSpec, isUnmetTab = false) {
    const totalTypes = Object.keys(GUEST_TYPES).length;
    const metCount = this.getAllGuests().length;
    const weakCount = Object.keys(GUEST_TYPES).filter((id) => this.storage.isWeaknessDiscovered(id)).length;

    const tabMeta = {
      melosok: {
        title: 'Melósok naplója',
        text: isUnmetTab
          ? 'Még egyetlen melós sem lépett be a kocsmádba. Nyisd ki a kaput, és amint betérnek, feljegyezzük őket!'
          : 'A bányák és műhelyek edzett vendégei. Használj Rendelésfelvevő pultot, hogy feljegyezd a gyengeségüket!',
      },
      nemesek: {
        title: 'Nemesek vendégkönyve',
        text: isUnmetTab
          ? 'Még nem járt nemesi vendég a kocsmában. Amint találkozol velük, megjelennek ezen az oldalon!'
          : 'Fürge, kényes vendégek. Pulttal felfedve és kiszolgálva örökre rögzül a kedvenc italuk!',
      },
      uriemberek: {
        title: 'Úriemberek társasága',
        text: isUnmetTab
          ? 'Még nem tért be úriember a kocsmába. A következő estéken felbukkannak és bekerülnek a naplóba!'
          : 'Mértékletes városi látogatók. A Rendelésfelvevő pult segítségével kiderítheted a gyengéjüket!',
      },
      specialis: {
        title: 'Speciális vendégek',
        text: isUnmetTab
          ? 'Még nem találkoztál különleges bajkeverőkkel a kocsmában. A 2. naptól fokozatosan feltűnnek az éjszakában!'
          : 'Különleges kocsmai bajkeverők. Minden új típus bekerül ide, amint először belép a bejáraton!',
      },
      bossok: {
        title: 'Bossok csarnoka',
        text: isUnmetTab
          ? 'Még nem találkoztál legendás ivóbajnokkal! Élj túl több estét — minden 5. napon éjfélkor próbára tesznek!'
          : 'A kocsma leghírhedtebb bajnokai, akik éjfél körül teszik próbára a vendéglátásodat.',
      },
    }[tabKey] || { title: 'Vendéglista', text: 'A betérő vendégek automatikusan bekerülnek a naplóba.' };

    let waveHtml = '';
    if (waveSpec) {
      const waveTitle = `Mai műszak (${waveSpec.dayNum}. NAP • 18:00–04:00):`;
      const parts = [];
      let unknownCnt = 0;
      for (const [k, cnt] of Object.entries(waveSpec.counts)) {
        if (this.storage.isGuestDiscovered(k)) {
          parts.push(`<strong>${cnt}×</strong> ${GUEST_TYPES[k]?.name || k}`);
        } else {
          unknownCnt += cnt;
        }
      }
      if (unknownCnt > 0) {
        parts.push(`<strong>${unknownCnt}×</strong> Ismeretlen vendég`);
      }
      waveHtml = `<div class="book-wave-note"><strong>${waveTitle}</strong><br/>${parts.join(' • ')}</div>`;
    }

    const progressHtml = `
      <div class="book-discovery-stats">
        <span>Felfedezett vendégek: <strong>${metCount} / ${totalTypes}</strong></span>
        <span>Ismert gyengeségek: <strong>${weakCount} / ${totalTypes}</strong></span>
      </div>
    `;

    return `
      <div class="book-empty-page">
        <div class="book-empty-emblem">${getSvgIcon('guestBook')}</div>
        <div class="book-empty-title">${tabMeta.title}</div>
        <p class="book-empty-text">${tabMeta.text}</p>
        ${progressHtml}
        ${waveHtml}
      </div>
    `;
  }

  renderGuestList() {
    const waveSpec = this.game?.shiftSpec || null;

    for (const tabBtn of this.el.guestBookTabs) {
      tabBtn.classList.toggle('active', tabBtn.dataset.guestTab === this.guestBookTab);
    }

    const list = this.getTabGuests(this.guestBookTab);
    const totalSpreads = Math.max(1, Math.ceil(list.length / 2));
    this.guestBookSpread = Math.max(0, Math.min(totalSpreads - 1, this.guestBookSpread));

    const leftIdx = this.guestBookSpread * 2;
    const rightIdx = leftIdx + 1;
    const leftGuest = list[leftIdx] || null;
    const rightGuest = list[rightIdx] || null;
    const isUnmetTab = list.length === 0;

    this.el.guestPageLeft.innerHTML = leftGuest
      ? this.buildGuestBookPageHtml(leftGuest, waveSpec)
      : this.buildGuestEmptyPageHtml(this.guestBookTab, waveSpec, isUnmetTab);

    this.el.guestPageRight.innerHTML = rightGuest
      ? this.buildGuestBookPageHtml(rightGuest, waveSpec)
      : this.buildGuestEmptyPageHtml(this.guestBookTab, waveSpec, isUnmetTab);

    this.el.guestPageNumLeft.textContent = `${leftIdx + 1}. oldal`;
    this.el.guestPageNumRight.textContent = `${rightIdx + 1}. oldal`;

    this.el.btnGuestPrev.classList.toggle('hidden', this.guestBookSpread <= 0);
    this.el.btnGuestNext.classList.toggle('hidden', this.guestBookSpread >= totalSpreads - 1);
  }

  openPauseMenu() {
    if (this.game && this.game.mode === 'playing') {
      this._wasPausedBeforeMenu = this.game.paused;
      this.game.setPaused(true);
    }
    this.el.pauseMenuModal.classList.remove('hidden');
    this.refreshHUD();
  }

  closePauseMenu(resumeIfWasRunning = true) {
    this.el.pauseMenuModal.classList.add('hidden');
    if (resumeIfWasRunning && this.game && this.game.mode === 'playing' && !this._wasPausedBeforeMenu) {
      this.game.setPaused(false);
    }
    this.refreshHUD();
  }

  setSelectedBuild(typeId) {
    for (const [id, btn] of this.buildCardEls.entries()) {
      btn.classList.toggle('selected', id === typeId);
    }
    this.el.buildHint.classList.toggle('hidden', !typeId);
  }

  // Torony / állomás kiválasztó: Italtornyoknak teljes magasságú JOBB OLDALI vertikális kör-ikonos fejlődési fa, Állomásoknak Körmenü!
  showInspector(tower) {
    if (!tower) {
      this.el.radialMenu.classList.add('hidden');
      this.el.hud?.classList.remove('has-tower-drawer');
      if (this.el.towerUpgradeDrawer) {
        this.el.towerUpgradeDrawer.classList.add('hidden');
        this.el.towerUpgradeDrawer.dataset.renderSig = '';
      }
      this.hideTooltip();
      return;
    }

    if (tower.kind === 'turret' && this.el.towerUpgradeDrawer) {
      this.el.radialMenu.classList.add('hidden');
      this.el.towerUpgradeDrawer.classList.remove('hidden');
      this.el.hud?.classList.add('has-tower-drawer');
      this.renderTowerUpgradeDrawer(tower);
      this.updateWorldOverlays();
      return;
    }

    this.el.hud?.classList.remove('has-tower-drawer');
    this.el.towerUpgradeDrawer?.classList.add('hidden');
    const spec = TOWERS[tower.typeId];
    const upState = this.game.getUpgradeStatus(tower);
    const sellVal = this.game.getSellValue(tower);

    this.el.radialMenu.classList.remove('hidden');
    this.el.radialName.textContent = spec.name;
    this.el.radialLevel.textContent = `${tower.level}. szint`;

    if (upState.status === 'max') {
      this.el.radialUpCost.textContent = 'MAX';
      this.el.iconRadialUp.innerHTML = getSvgIcon('upgradeArrow');
      this.el.btnRadialUpgrade.disabled = true;
    } else if (upState.status === 'locked') {
      this.el.radialUpCost.textContent = 'Hírnév kell';
      this.el.iconRadialUp.innerHTML = getSvgIcon('padlock');
      this.el.btnRadialUpgrade.disabled = true;
    } else {
      this.el.radialUpCost.textContent = `${upState.cost}g`;
      this.el.iconRadialUp.innerHTML = getSvgIcon('upgradeArrow');
      this.el.btnRadialUpgrade.disabled = this.game.gold < upState.cost;
    }
    this.el.radialSellVal.textContent = `+${sellVal}g`;
    this.el.btnRadialPrio.classList.add('hidden');

    this.updateWorldOverlays();
  }

  // Vertikális jobb oldali toronyfejlesztő panel: Törzs (1->2) -> 3. szinten 3 ág választása -> 4. & 5. szint (Aranyért!)
  renderTowerUpgradeDrawer(tower) {
    const drawer = this.el.towerUpgradeDrawer;
    if (!drawer || !this.game || !tower) return;

    const spec = TOWERS[tower.typeId];
    const cfg = TOWER_UPGRADE_PATHS[tower.typeId];
    if (!spec || !cfg) return;

    const trunkRank = tower.trunkRank || 0;
    const chosenBranch = tower.chosenBranch || null;
    const branchRank = tower.branchRank || 0;
    const totalStage = trunkRank + branchRank; // 0..5
    const stageBadge = chosenBranch
      ? `${chosenBranch} • ${2 + branchRank}. szint`
      : trunkRank > 0
      ? `${trunkRank}. szint`
      : 'Alap (0. sz.)';

    const stats = this.game.getTowerStats(tower);
    const sellVal = this.game.getSellValue(tower);
    const gold = Math.floor(this.game.gold);

    const trunkKey = [1, 2]
      .map((t) => {
        const st = this.game.getTowerTrunkTierStatus(tower, t);
        return `${st.status}:${st.status === 'ready' && gold >= st.cost ? 1 : 0}`;
      })
      .join(',');
    const branchKey = PATH_KEYS.map((pk) =>
      [3, 4, 5]
        .map((t) => {
          const st = this.game.getTowerBranchTierStatus(tower, pk, t);
          return `${st.status}:${st.status === 'ready' && gold >= st.cost ? 1 : 0}`;
        })
        .join(',')
    ).join('|');
    const renderSig = `${tower.pad?.id || ''}|${tower.typeId}|${trunkRank}|${chosenBranch || ''}|${branchRank}|${tower.level}|${tower.targetPriority}|${sellVal}|${stats.range.toFixed(1)}|${stats.fireRate.toFixed(2)}|${Math.round(stats.intoxicationDamage)}|${trunkKey}|${branchKey}|${this.towerDrawerDetailsExpanded ? 1 : 0}`;
    if (drawer.dataset.renderSig === renderSig) {
      const servedEl = drawer.querySelector('#tud-served-pill');
      if (servedEl) servedEl.textContent = `Kiszolgálva: ${tower.servedCount || 0}`;
      return;
    }
    drawer.dataset.renderSig = renderSig;

    // Passzív Parafatabla mikro-buffok kompakt összefoglalása (in-game nem foglalnak gombhelyet!)
    const bonuses = this.storage.getBonuses();
    const mt = bonuses.minorTurretStats?.[tower.typeId];
    const mg = bonuses.minorGlobalStats;
    const passiveParts = [];
    const totDmg = Math.round(((mt?.dmg || 0) + (mg?.dmgPct || 0)) * 100);
    const totRate = Math.round(((mt?.rate || 0) + (mg?.ratePct || 0)) * 100);
    const totRange = Math.round(((mt?.range || 0) + (mg?.rangePct || 0)) * 100);
    const totTol = Math.round(((mt?.tol || 0) + (mg?.tolPct || 0)) * 100);
    if (totDmg > 0) passiveParts.push(`+${totDmg}% erő`);
    if (totRate > 0) passiveParts.push(`+${totRate}% gyors`);
    if (totRange > 0) passiveParts.push(`+${totRange}% táv`);
    if (totTol > 0) passiveParts.push(`+${totTol}% pajzs`);
    const passiveSummaryHtml =
      passiveParts.length > 0
        ? `<div class="tud-passive-summary">★ Passzív fa-buffok: <strong>${passiveParts.join(' • ')}</strong></div>`
        : '';

    const shortPrio = {
      first: 'Legelőrébb',
      weakness: 'Gyengeség',
      strongest: 'Legerősebb',
      closest: 'Legközelebb',
    };
    const prioLabel = shortPrio[tower.targetPriority] || 'Legelőrébb';

    // 1. Közös Törzs kör-ikonos medálok (1. szint ↓ 2. szint)
    const renderTrunkCircle = (tier) => {
      const st = this.game.getTowerTrunkTierStatus(tower, tier);
      const ts = st.tierSpec;
      const canAfford = st.status === 'ready' && gold >= st.cost;
      let cls = `tud-circ-node status-${st.status}`;
      if (st.status === 'ready') cls += canAfford ? ' can-buy' : ' cant-afford';
      let priceTxt = '';
      if (st.status === 'owned') priceTxt = '✓ AKTÍV';
      else if (st.status === 'ready') priceTxt = `${st.cost}g`;
      else if (st.status === 'locked_prev') priceTxt = `${st.cost}g`;
      else priceTxt = '🔒';
      const ico = pickUpgradeIcon(ts, tower.typeId);
      return `
        <div class="tud-trunk-node-row icon-only-row">
          <button class="${cls}" data-kind="trunk" data-tier="${tier}">
            <span class="tud-cn-lvl">${tier}.</span>
            <span class="tud-cn-inner">${getSvgIcon(ico)}</span>
            <span class="tud-cn-price">${priceTxt}</span>
          </button>
        </div>
      `;
    };

    // 2. Teljes 3 oszlopos vertikális kör-ikonos fejlődési fa (ÁG A | ÁG B | ÁG C × 3. -> 4. -> 5. szint!)
    const renderBranchColumn = (pk) => {
      const pDef = cfg[pk];
      const isChosen = chosenBranch === pk;
      const isOther = Boolean(chosenBranch && chosenBranch !== pk);
      const nodesHtml = [3, 4, 5]
        .map((tier, idx) => {
          const st = this.game.getTowerBranchTierStatus(tower, pk, tier);
          const ts = st.tierSpec;
          const canAfford = st.status === 'ready' && gold >= st.cost;
          let cls = `tud-circ-node is-branch-node status-${st.status}`;
          if (tier === 3) cls += ' is-spec';
          if (tier === 5) cls += ' is-ult';
          if (st.status === 'ready') cls += canAfford ? ' can-buy' : ' cant-afford';
          let priceTxt = '';
          if (st.status === 'owned') priceTxt = '✓';
          else if (st.status === 'ready') priceTxt = `${st.cost}g`;
          else if (st.status === 'locked_trunk' || st.status === 'locked_prev') priceTxt = `${st.cost}g`;
          else if (st.status === 'locked_tree') priceTxt = '🔒';
          else priceTxt = '✕';

          const ico = pickUpgradeIcon(ts, tower.typeId);
          const pipeBelow =
            idx < 2
              ? `<div class="tud-v-pipe ${st.status === 'owned' ? 'lit' : ''}"></div>`
              : '';
          return `
            <div class="tud-bnode-wrap icon-only-bnode">
              <button class="${cls}" style="--path-accent:${pDef.color}" data-kind="branch" data-path="${pk}" data-tier="${tier}">
                <span class="tud-cn-lvl">${tier}.</span>
                <span class="tud-cn-inner">${getSvgIcon(ico)}</span>
                <span class="tud-cn-price">${priceTxt}</span>
              </button>
            </div>
            ${pipeBelow}
          `;
        })
        .join('');

      return `
        <div class="tud-tree-col ${isChosen ? 'is-chosen' : ''} ${isOther ? 'is-dimmed' : ''}" style="--path-accent:${pDef.color}">
          <div class="tud-tree-col-head">
            <span class="tud-tc-badge">${isChosen ? `✓ ${pk}` : `${pk} ÁG`}</span>
          </div>
          <div class="tud-tree-col-nodes">
            ${nodesHtml}
          </div>
        </div>
      `;
    };

    const branchSectionHtml = `
      <div class="tud-tree-fork ${trunkRank >= 2 ? 'lit' : ''}">
        <svg class="tud-tree-fork-svg" viewBox="0 0 360 32" preserveAspectRatio="none">
          <path d="M 180 0 L 180 14 M 60 14 L 300 14 M 60 14 L 60 32 M 180 14 L 180 32 M 300 14 L 300 32" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <div class="tud-fork-banner">
          <span>${chosenBranch ? `AKTÍV IRÁNY: ${chosenBranch} — ${cfg[chosenBranch].name.toUpperCase()}` : '3. SZINT — VÁLASSZ 1 IRÁNYT A 3 KÖZÜL!'}</span>
        </div>
      </div>
      <div class="tud-tree-cols">
        ${PATH_KEYS.map((pk) => renderBranchColumn(pk)).join('')}
      </div>
    `;

    drawer.innerHTML = `
      <div class="tud-header">
        <div class="tud-portrait">${getSvgIcon(tower.typeId)}</div>
        <div class="tud-title-wrap">
          <div class="tud-title-row">
            <strong>${spec.name}</strong>
            <span class="tud-code-pill">${stageBadge}</span>
          </div>
          <div class="tud-sub-row">
            <span class="tud-lvl-pill">${totalStage}/5 fejlettség</span>
            <span id="tud-served-pill" class="tud-rule-pill">Kiszolgálva: ${tower.servedCount || 0}</span>
          </div>
        </div>
        <button id="btn-tud-close" class="tud-close-btn" title="Bezárás (ESC)">✕</button>
      </div>

      <div class="tud-stats-bar">
        <div class="tud-stat"><span>Hatótáv</span><strong>${stats.range.toFixed(1)} m</strong></div>
        <div class="tud-stat"><span>Tűzgyorsaság</span><strong>${stats.fireRate.toFixed(2)}/s</strong></div>
        <div class="tud-stat"><span>Kiszolgálás</span><strong>${Math.round(stats.intoxicationDamage)}%</strong></div>
        <div class="tud-stat"><span>Pajzsbontás</span><strong>${stats.toleranceDamage.toFixed(1)}</strong></div>
      </div>

      ${passiveSummaryHtml}

      <div class="tud-prio-row">
        <span class="tud-prio-lbl">Célzás:</span>
        <button id="btn-tud-prio" class="tud-prio-btn" title="Célzási prioritás váltása">
          <span>${prioLabel}</span>
          <span class="tud-prio-swap">↻</span>
        </button>
        <button id="btn-tud-details" class="tud-details-toggle-btn ${this.towerDrawerDetailsExpanded ? 'is-open' : ''}" title="Teljes szöveges leírás be/ki">
          Részletek ${this.towerDrawerDetailsExpanded ? '▴' : '▾'}
        </button>
      </div>

      <div class="tud-v-flow">
        <div class="tud-section-tag">KÖZÖS TÖRZS (1. → 2. SZINT)</div>
        <div class="tud-trunk-stack">
          ${renderTrunkCircle(1)}
          <div class="tud-v-pipe ${trunkRank >= 1 ? 'lit' : ''}"></div>
          ${renderTrunkCircle(2)}
        </div>
        ${branchSectionHtml}
      </div>

      <div class="tud-footer">
        <button id="btn-tud-sell" class="tud-sell-btn">
          <span>Eladás (+${sellVal} Arany)</span>
        </button>
      </div>
    `;

    drawer.querySelector('#btn-tud-close')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideTooltip();
      this.game.selectTower(null);
    });
    drawer.querySelector('#btn-tud-prio')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.game.cycleSelectedTowerPriority();
    });
    drawer.querySelector('#btn-tud-details')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.sfx.playClick();
      this.towerDrawerDetailsExpanded = !this.towerDrawerDetailsExpanded;
      this.renderTowerUpgradeDrawer(tower);
    });
    drawer.querySelector('#btn-tud-sell')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const needConfirm = Boolean(this.settings?.get('confirmSellTier3')) && totalStage >= 3;
      if (needConfirm && this._sellConfirmTowerId !== tower.id) {
        this._sellConfirmTowerId = tower.id;
        const btn = e.currentTarget;
        btn.classList.add('confirm-armed');
        btn.innerHTML = `<span>${getLanguage() === 'en' ? 'Click again to SELL!' : 'Biztosan eladod? Kattints újra!'}</span>`;
        this.sfx.playClick();
        return;
      }
      this._sellConfirmTowerId = null;
      this.hideTooltip();
      this.game.sellSelectedTower();
    });

    const allBtns = drawer.querySelectorAll('[data-kind="trunk"], [data-kind="branch"]');
    for (const btn of allBtns) {
      const kind = btn.dataset.kind;
      const tier = Number(btn.dataset.tier);
      const pk = btn.dataset.path || null;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (kind === 'trunk') {
          const st = this.game.getTowerTrunkTierStatus(tower, tier);
          if (st.status === 'ready') {
            this.hideTooltip();
            this.game.upgradeTowerTrunk(tower);
          } else if (st.status === 'locked_tree') {
            this.showBanner(`Előbb oldd fel a(z) „${st.tierSpec.name}” szintet az Emeleti Parafatablán (${st.tierSpec.hirnevCost} Hírnév)!`, 'warn');
          } else if (st.status === 'locked_prev') {
            this.showBanner('Előbb vedd meg az 1. szintet Aranyért!', 'warn');
          }
        } else {
          const st = this.game.getTowerBranchTierStatus(tower, pk, tier);
          if (st.status === 'ready') {
            this.hideTooltip();
            this.game.upgradeTowerBranch(tower, pk);
          } else if (st.status === 'locked_trunk') {
            this.showBanner('Előbb fejleszd fel a tornyot a közös 2. szintre Aranyért!', 'warn');
          } else if (st.status === 'locked_tree') {
            this.showBanner(`Előbb oldd fel a(z) „${st.tierSpec.name}” ágat az Emeleti Parafatabla 2. fülén (${st.tierSpec.hirnevCost} Hírnév)!`, 'warn');
          } else if (st.status === 'locked_prev') {
            this.showBanner(`Előbb vedd meg a(z) ${pk}${tier - 1}. szintet Aranyért!`, 'warn');
          }
        }
      });

      btn.addEventListener('mouseenter', (e) => {
        const st =
          kind === 'trunk'
            ? this.game.getTowerTrunkTierStatus(tower, tier)
            : this.game.getTowerBranchTierStatus(tower, pk, tier);
        const ts = st.tierSpec;
        if (!ts) return;
        const statList = this.formatModsToStats(ts.mods, ts.shortEffect);
        let statusLine = '';
        if (st.status === 'owned') {
          statusLine = '<span style="color:#7ef59b">✓ Aktív</span>';
        } else if (st.status === 'ready') {
          statusLine =
            gold >= st.cost
              ? `<span style="color:#ffd866">${st.cost}g</span>`
              : `<span style="color:#ff8a8a">${st.cost}g (kevés Arany)</span>`;
        } else if (st.status === 'locked_trunk') {
          statusLine = `<span style="color:#f5c882">🔒 Kell: 2. szint • ${st.cost}g</span>`;
        } else if (st.status === 'locked_prev') {
          statusLine = `<span style="color:#f5c882">🔒 Kell: ${tier - 1}. szint • ${st.cost}g</span>`;
        } else if (st.status === 'locked_tree') {
          statusLine = `<span style="color:#d8a8ff">🔒 Parafatabla: ${ts.hirnevCost} Hírnév</span>`;
        } else {
          statusLine = '<span style="color:#ff9494">✕ Másik ág aktív</span>';
        }
        const labelPrefix = kind === 'trunk' ? `${tier}. szint` : `${pk}${tier}. szint`;
        if (this.towerDrawerDetailsExpanded) {
          const chipsHtml = statList.map((s) => `<span class="tt-stat-chip">${s}</span>`).join('');
          this.showTooltip(
            e.clientX,
            e.clientY,
            `${spec.shortName} • ${labelPrefix}: ${ts.name}`,
            `<div class="tt-stat-chips">${chipsHtml}</div><div class="tt-detail-prose">${ts.description}</div>${statusLine}`,
            pickUpgradeIcon(ts, tower.typeId)
          );
        } else {
          this.showSkillStatsTooltip(e.clientX, e.clientY, statList, statusLine);
        }
      });
      btn.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      btn.addEventListener('mouseleave', () => this.hideTooltip());
    }
  }

  // Világ-térhez kötött 2D UI pozicionálása minden frame-ben (Körmenü, Bejárati hullámjelző, szobajelzők + Emeleti szoba címkék)
  updateWorldOverlays() {
    if (!this.game) return;

    if (this.game.mode === 'upstairs') {
      this.el.worldUiLayer.classList.add('hidden');
      const hideTags = this.game.upstairsModalOpen;
      this.el.upstairsWorldLayer.classList.toggle('hidden', hideTags);
      if (hideTags || !this.game.upstairsEnv) return;

      const pts = this.game.upstairsEnv.interactPoints;
      const near = this.game.upstairsPlayer?.nearInteract;

      const placeTag = (el, pos, isNear) => {
        const sp = this.game.projectToScreen(pos.x, pos.y, pos.z);
        el.style.transform = `translate3d(${Math.round(sp.x)}px, ${Math.round(sp.y)}px, 0) translate(-50%, -100%)`;
        el.classList.toggle('is-near', isNear);
        const prompt = el.querySelector('.up-e-prompt');
        if (prompt) prompt.classList.toggle('hidden', !isNear);
      };

      placeTag(this.el.upTagBoard, pts.board.labelPos, near === 'board');
      placeTag(this.el.upTagHandbook, pts.handbook.labelPos, near === 'handbook');
      placeTag(this.el.upTagBed, pts.bed.labelPos, near === 'bed');
      if (this.el.upTagChest && pts.chest) {
        placeTag(this.el.upTagChest, pts.chest.labelPos, near === 'chest');
      }
      return;
    }

    this.el.upstairsWorldLayer.classList.add('hidden');
    if (this.game.mode !== 'playing') {
      this.el.worldUiLayer.classList.add('hidden');
      return;
    }
    this.el.worldUiLayer.classList.remove('hidden');

    // 0. Kocsmáros (TE) feletti felirat + [W][A][S][D] MOZGÁS jelzés az oktató elején
    if (this.game.player) {
      const pl = this.game.player;
      const topP = this.game.projectToScreen(pl.x, 2.25, pl.z);
      this.el.heroNameTag.classList.remove('hidden');
      this.el.heroNameTag.style.transform = `translate3d(${Math.round(topP.x)}px, ${Math.round(topP.y)}px, 0) translate(-50%, -100%)`;

      const showWasd = this.tutorialStep === 'move_hero';
      this.el.heroWasdHint.classList.toggle('hidden', !showWasd);
      if (showWasd) {
        const botP = this.game.projectToScreen(pl.x, 0.05, pl.z + 1.05);
        this.el.heroWasdHint.style.transform = `translate3d(${Math.round(botP.x)}px, ${Math.round(botP.y)}px, 0) translate(-50%, 6px)`;
      }
    }

    // 0b. Törzsvendég (szövetséges dumagép) névjelzője, amikor bent tartózkodik a kocsmában
    if (this.game.regularPatron && this.el.regularNameTag) {
      const rp = this.game.regularPatron;
      const rpPos = this.game.projectToScreen(rp.x, 2.2, rp.z);
      this.el.regularNameTag.classList.remove('hidden');
      this.el.regularNameTag.style.transform = `translate3d(${Math.round(rpPos.x)}px, ${Math.round(rpPos.y)}px, 0) translate(-50%, -100%)`;
    } else if (this.el.regularNameTag) {
      this.el.regularNameTag.classList.add('hidden');
    }

    // 1. Kingdom Rush Körmenü a kiválasztott támogató állomás körül (italtornyok a jobb oldali BTD6 panelen nyílnak!)
    if (this.game.selectedTower && this.game.selectedTower.kind !== 'turret') {
      const pad = this.game.selectedTower.pad;
      const p = this.game.projectToScreen(pad.x, 0.9, pad.z);
      this.el.radialMenu.style.transform = `translate3d(${Math.round(p.x - 76)}px, ${Math.round(p.y - 76)}px, 0)`;
    }

    // 1b. Kocsmaajtó lebegő [E] nyitás jelző (előkészületi / setup fázisban!)
    const fd = this.game.env?.frontDoor;
    if (this.game.waitingDoorOpen && fd && this.el.tavernDoorTag && !this.game.slotModalOpen) {
      const dp = this.game.projectToScreen(fd.labelPos.x, fd.labelPos.y, fd.labelPos.z);
      const isNearDoor = !!this.game.player?.nearFrontDoor;
      this.el.tavernDoorTag.classList.remove('hidden');
      this.el.tavernDoorTag.classList.toggle('is-near', isNearDoor);
      const prompt = this.el.tavernDoorTag.querySelector('.up-e-prompt');
      if (prompt) prompt.classList.toggle('hidden', !isNearDoor);
      this.el.tavernDoorTag.style.transform = `translate3d(${Math.round(dp.x)}px, ${Math.round(dp.y)}px, 0) translate(-50%, -100%)`;
    } else if (this.el.tavernDoorTag) {
      this.el.tavernDoorTag.classList.add('hidden');
    }

    // 1b. Szabotált / tönkretett torony lebegő [E] javítás jelzője (Torony-szabotázs eventnél!)
    if (this.el.brokenTowerTag) {
      const broken =
        this.game.player?.nearBrokenTower ||
        this.game.towers.find((t) => t.sabotagedTimer > 0) ||
        null;
      if (broken && broken.sabotagedTimer > 0) {
        const bp = this.game.projectToScreen(broken.pad.x, 2.35, broken.pad.z);
        const isNear = this.game.player?.nearBrokenTower === broken;
        const tName = TOWERS[broken.typeId]?.shortName || 'Torony';
        this.el.brokenTowerTag.classList.remove('hidden');
        this.el.brokenTowerTag.classList.toggle('is-near', isNear);
        if (this.el.brokenTowerName) this.el.brokenTowerName.textContent = `${tName} leállt! (${Math.ceil(broken.sabotagedTimer)}s)`;
        if (this.el.brokenTowerHint) {
          this.el.brokenTowerHint.textContent = isNear ? 'Nyomj [E]-t a javításhoz!' : 'Sétálj oda a Kocsmárossal!';
        }
        const prompt = this.el.brokenTowerTag.querySelector('.up-e-prompt');
        if (prompt) prompt.classList.toggle('hidden', !isNear);
        this.el.brokenTowerTag.style.transform = `translate3d(${Math.round(bp.x)}px, ${Math.round(bp.y)}px, 0) translate(-50%, -100%)`;
      } else {
        this.el.brokenTowerTag.classList.add('hidden');
      }
    }

    // 2. VIP Szerencseautomata lebegő [E] jelzője (ha a VIP Különterem nyitva van!)
    const slot = this.game.env?.vipSlotMachine;
    const bonuses = this.storage.getBonuses();
    if (bonuses.unlockVip && slot && slot.group.visible && !this.game.slotModalOpen) {
      const sp = this.game.projectToScreen(slot.labelPos.x, slot.labelPos.y, slot.labelPos.z);
      const isNearSlot = !!this.game.player?.nearSlotMachine;
      this.el.vipSlotTag.classList.remove('hidden');
      this.el.vipSlotTag.classList.toggle('is-near', isNearSlot);
      this.el.vipSlotCostHint.textContent = `Pörgetés: ${this.storage.getSlotSpinCost()} Arany`;
      const prompt = this.el.vipSlotTag.querySelector('.up-e-prompt');
      if (prompt) prompt.classList.toggle('hidden', !isNearSlot);
      this.el.vipSlotTag.style.transform = `translate3d(${Math.round(sp.x)}px, ${Math.round(sp.y)}px, 0) translate(-50%, -100%)`;
    } else {
      this.el.vipSlotTag.classList.add('hidden');
    }

    // 3. Tavern Master Bővíthető Szobák Jelzőtáblái (Pincehelyiség és VIP Különterem)

    if (!bonuses.unlockCellar) {
      const cp = this.game.projectToScreen(-16.7, 1.15, -0.4);
      const canBuyC = this.storage.canBuySkill('unlockCellar');
      const costC = this.storage.getSkillCost('unlockCellar');
      this.el.roomBadgeCellar.classList.remove('hidden');
      this.el.roomBadgeCellar.classList.toggle('affordable', canBuyC);
      this.el.rebCostCellar.textContent = canBuyC ? `Megnyitható! (${costC} Hírnév)` : `${costC} Hírnév`;
      const wantKeyC = canBuyC ? '1' : '0';
      if (this.el.iconLockCellar.dataset.k !== wantKeyC) {
        this.el.iconLockCellar.dataset.k = wantKeyC;
        this.el.iconLockCellar.innerHTML = getSvgIcon(canBuyC ? 'unlockKey' : 'padlock');
      }
      this.el.roomBadgeCellar.style.transform = `translate3d(${Math.round(cp.x)}px, ${Math.round(
        cp.y
      )}px, 0) translate(-50%, -50%)`;
    } else {
      this.el.roomBadgeCellar.classList.add('hidden');
    }

    if (!bonuses.unlockVip) {
      const vp = this.game.projectToScreen(16.7, 1.15, -0.4);
      const canBuyV = this.storage.canBuySkill('unlockVip');
      const costV = this.storage.getSkillCost('unlockVip');
      this.el.roomBadgeVip.classList.remove('hidden');
      this.el.roomBadgeVip.classList.toggle('affordable', canBuyV);
      this.el.rebCostVip.textContent = canBuyV ? `Megnyitható! (${costV} Hírnév)` : `${costV} Hírnév`;
      const wantKeyV = canBuyV ? '1' : '0';
      if (this.el.iconLockVip.dataset.k !== wantKeyV) {
        this.el.iconLockVip.dataset.k = wantKeyV;
        this.el.iconLockVip.innerHTML = getSvgIcon(canBuyV ? 'unlockKey' : 'padlock');
      }
      this.el.roomBadgeVip.style.transform = `translate3d(${Math.round(vp.x)}px, ${Math.round(
        vp.y
      )}px, 0) translate(-50%, -50%)`;
    } else {
      this.el.roomBadgeVip.classList.add('hidden');
    }
  }

  updateAbilities(cooldowns) {
    const bonuses = this.storage.getBonuses();
    for (const [id, btn] of this.abilityBtnEls.entries()) {
      const unlocked = this.storage.isAbilityUnlocked(id);
      const lockOverlay = btn.querySelector('.ability-lock-overlay');
      const hotkeyEl = btn.querySelector('.ab-hotkey');
      const overlay = btn.querySelector('.ability-cd-overlay');

      btn.classList.toggle('locked-ability', !unlocked);
      if (lockOverlay) lockOverlay.classList.toggle('hidden', unlocked);
      if (hotkeyEl) hotkeyEl.classList.toggle('hidden', !unlocked);

      if (!unlocked) {
        btn.disabled = false;
        overlay.classList.add('hidden');
        continue;
      }

      const rem = cooldowns[id] || 0;
      const cdMult = bonuses.abilityCooldownMult?.[id] ?? bonuses.cooldownMultiplier ?? 1;
      const total = ABILITIES[id].cooldown * cdMult;
      if (rem > 0.05) {
        btn.disabled = true;
        overlay.classList.remove('hidden');
        overlay.querySelector('.cd-secs').textContent = `${Math.ceil(rem)}s`;
        const arc = overlay.querySelector('.cd-arc');
        const ratio = Math.min(1, rem / Math.max(0.1, total));
        arc.style.strokeDashoffset = `${94.25 * (1 - ratio)}`;
      } else {
        btn.disabled = false;
        overlay.classList.add('hidden');
      }
    }
  }

  // Lebegő vendég-sávok: PlateUp!-szerű tiszta fehér gyengeség-buborék + Tűréshatár pajzstörés-animáció
  updateGuestBars(items) {
    const activeIds = new Set();
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      activeIds.add(item.id);
      let entry = this.guestBarEls.get(item.id);
      if (!entry) {
        const el = document.createElement('div');
        el.className = 'guest-bar-wrap';
        if (item.isBoss) el.classList.add('boss');
        if (item.isTaxCollector) el.classList.add('tax');
        if (item.tauntsTurrets) el.classList.add('taunt');
        if (item.isStinker) el.classList.add('stinker');
        const specialPill = item.tauntsTurrets
          ? '<span class="guest-special-pill taunt-pill">PROVOKÁL!</span>'
          : item.isStinker
          ? '<span class="guest-special-pill stinker-pill">BŰZ!</span>'
          : item.isDrummer
          ? '<span class="guest-special-pill drum-pill">DOB +GYORS!</span>'
          : '';
        const adaptPill =
          item.beerAdaptPct > 0
            ? `<span class="guest-special-pill beer-adapt-pill">SÖR -${item.beerAdaptPct}%</span>`
            : '';
        el.innerHTML = `
          <div class="plateup-bubble hidden" title="Felfedett italgyengeség"></div>
          <span class="guest-special-pill iron-will-pill ${item.ironWill ? '' : 'hidden'}">ACÉLGYOMOR (-65%)</span>
          ${adaptPill}
          ${specialPill}
          <div class="guest-top-row">
            <div class="weakness-badge" title="Ismeretlen italgyengeség (Rendelésfelvevő pult fedi fel)">?</div>
            <span class="guest-name-tag">${item.name}</span>
          </div>
          <div class="dual-bars">
            <div class="bar-track bar-track-tol" title="Tűréshatár"><div class="bar-fill-tol"></div></div>
            <div class="bar-track" title="Kiszolgáltság"><div class="bar-fill-intox"></div></div>
          </div>
        `;
        this.el.guestBarsLayer.appendChild(el);
        entry = {
          el,
          bubble: el.querySelector('.plateup-bubble'),
          ironPill: el.querySelector('.iron-will-pill'),
          tolTrack: el.querySelector('.bar-track-tol'),
          tolFill: el.querySelector('.bar-fill-tol'),
          intoxFill: el.querySelector('.bar-fill-intox'),
          badge: el.querySelector('.weakness-badge'),
          lastTol: -1,
          lastIntox: -1,
          revealed: false,
          broken: false,
          lastIron: !!item.ironWill,
        };
        this.guestBarEls.set(item.id, entry);
      }

      if (entry.ironPill && !!item.ironWill !== entry.lastIron) {
        entry.lastIron = !!item.ironWill;
        entry.ironPill.classList.toggle('hidden', !item.ironWill);
      }

      const gx = item.x | 0;
      const gy = item.y | 0;
      if (gx !== entry.lastX || gy !== entry.lastY) {
        entry.lastX = gx;
        entry.lastY = gy;
        entry.el.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -100%)`;
      }

      const tolR = Math.round(item.tolerancePct);
      if (tolR !== entry.lastTol) {
        entry.lastTol = tolR;
        entry.tolFill.style.width = `${tolR}%`;
      }

      // Pajzstörés-effekt a Tűréshatár sávon lenullázódáskor
      if (item.shieldJustBroke && !entry.broken) {
        entry.broken = true;
        entry.tolTrack.classList.add('shattered', 'broken');
        const crack = document.createElement('div');
        crack.className = 'shield-crack-burst';
        crack.innerHTML = getSvgIcon('shieldCrack');
        entry.tolTrack.appendChild(crack);
        setTimeout(() => crack.remove(), 620);
      }

      const intoxR = Math.round(item.intoxPct);
      if (intoxR !== entry.lastIntox) {
        entry.lastIntox = intoxR;
        entry.intoxFill.style.width = `${intoxR}%`;
      }

      // PlateUp! fehér buborék megjelenítése a Rendelésfelvevő pult szkennelése után
      if (item.revealed && !entry.revealed) {
        entry.revealed = true;
        entry.badge.classList.add('hidden');
        entry.bubble.innerHTML = getSvgIcon(item.weakness);
        entry.bubble.classList.remove('hidden');
      }
    }

    for (const [id, entry] of this.guestBarEls.entries()) {
      if (!activeIds.has(id)) {
        entry.el.remove();
        this.guestBarEls.delete(id);
      }
    }
  }

  spawnFloatingText(worldX, worldY, worldZ, text, kind = 'gold') {
    if (!this.game) return;
    if (kind === 'insult' && this.settings && !this.settings.get('showInsults')) return;
    const fMode = this.settings?.get('floatingTextMode') || 'all';
    if (kind !== 'insult') {
      if (fMode === 'off') return;
      if (fMode === 'important' && !['gold', 'danger', 'shield', 'warn'].includes(kind)) return;
    }
    const screen = this.game.projectToScreen(worldX, worldY, worldZ);
    const el = document.createElement('div');
    el.className = `floating-popup ${kind}`;
    el.textContent = text;
    el.style.left = `${screen.x}px`;
    el.style.top = `${screen.y}px`;
    this.el.floatingTextLayer.appendChild(el);
    setTimeout(() => el.remove(), kind === 'insult' ? 2350 : 1160);
  }

  showBanner(text, style = 'normal') {
    const b = this.el.waveBanner;
    b.textContent = text;
    b.className = '';
    if (style === 'boss') b.classList.add('boss');
    if (style === 'gold') b.classList.add('gold');
    if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
    this.bannerTimeout = setTimeout(() => {
      b.classList.add('hidden');
    }, 3200);
  }

  // --- 1. EMELETI MODÁL: PARAFATABLA (1. Söntés és Arzenál + 2. Kocsma Felújítása — piros/arany fonalakkal!) ---
  openSkillTree() {
    if (this.game && this.game.mode === 'playing') {
      this.showBanner('A Parafatabla és a Kézikönyv az Emeleti hálószobában, a napok között nyitható meg [E] gombbal!', 'warn');
      return;
    }
    if (
      this.activeSkillTab !== 'arsenal' &&
      this.activeSkillTab !== 'turrets' &&
      this.activeSkillTab !== 'tavern'
    ) {
      this.activeSkillTab = 'tavern';
    }
    if (this.game && this.game.mode === 'upstairs') {
      this.game.setUpstairsModalOpen(true);
    }
    this.el.handbookModal.classList.add('hidden');
    this.el.skillModal.classList.remove('hidden');
    this.renderSkillTree();
  }

  closeSkillTree() {
    this.hideTooltip();
    this.el.skillModal.classList.add('hidden');
    this.rebuildBuildCardsUI();
    this.refreshMainMenuStats();
    if (this.game) {
      if (this.game.mode === 'upstairs') {
        this.game.setUpstairsModalOpen(false);
        this.refreshUpstairsUI();
      }
      this.game.applyRoomUnlocks(false);
      this.refreshHUD();
    }
  }

  buySkillAndRefresh(node) {
    if (this.storage.buySkill(node.id)) {
      this.sfx.playUpgrade();
      this.rebuildBuildCardsUI();
      if (this.game) {
        this.game.applyRoomUnlocks(false);
        this.refreshHUD();
      }
      this.refreshMainMenuStats();
      this.refreshUpstairsUI();
      if (!this.el.skillModal.classList.contains('hidden')) {
        this.renderSkillTree();
        this.renderSkillDetail(node);
      }
      if (!this.el.handbookModal.classList.contains('hidden')) {
        this.renderHandbook();
        this.renderHandbookDetail(node);
      }
    }
  }

  // --- 2. EMELETI MODÁL: „HOGYAN VEZESSÜNK JÓ KOCSMÁT?” ILLUSZTRÁLT KÉZIKÖNYV (3. ág: Kocsmáros & Aktív Képességek) ---
  openHandbook(options = {}) {
    if (this.game && this.game.mode === 'playing') {
      this.showBanner('A Kézikönyv az Emeleti hálószobában, az íróasztalon nyitható meg [E] gombbal!', 'warn');
      return;
    }
    this.handbookReturnTo = options.returnTo || null;
    if (this.game && this.game.mode === 'upstairs') {
      this.game.setUpstairsModalOpen(true);
    }
    if (this.handbookReturnTo === 'mainMenu') {
      this.el.mainMenu.classList.add('hidden');
    } else if (this.handbookReturnTo === 'worldMap') {
      this.el.worldMapModal.classList.add('hidden');
    }
    this.el.skillModal.classList.add('hidden');
    this.el.handbookModal.classList.remove('hidden');
    this.renderHandbook();
  }

  closeHandbook() {
    this.hideTooltip();
    this.el.handbookModal.classList.add('hidden');
    this.rebuildBuildCardsUI();
    this.refreshMainMenuStats();
    const returnTo = this.handbookReturnTo;
    this.handbookReturnTo = null;
    if (returnTo === 'worldMap') {
      this.openWorldMap();
      return;
    }
    if (returnTo === 'mainMenu') {
      this.el.mainMenu.classList.remove('hidden');
      this.refreshMainMenuStats();
      return;
    }
    // Ha csőd vagy új kocsma nyitása közben zárja be a Kézikönyvet, indítsuk el az 1. Napot!
    if (this.game && (this.game.mode === 'bankrupt' || this.storage.canSpendXpNow())) {
      this.launchPreparedNewTavern();
      return;
    }
    if (this.game) {
      if (this.game.mode === 'upstairs') {
        this.game.setUpstairsModalOpen(false);
        this.refreshUpstairsUI();
      }
      this.refreshHUD();
    }
  }

  renderHandbook() {
    const curXp = this.storage.getXp();
    const canSpend = this.storage.canSpendXpNow();
    this.el.handbookHirnevVal.textContent = `${curXp} XP`;

    if (this.el.btnHandbookStartTavern) {
      this.el.btnHandbookStartTavern.classList.toggle('hidden', !canSpend);
      this.el.btnHandbookStartTavern.textContent = this.storage.needsRegionPick()
        ? 'Új helyen kocsma nyitása ▶'
        : 'Kocsma indítása ▶';
    }

    const byId = Object.fromEntries(SKILL_TREE_NODES.map((n) => [n.id, n]));
    const leftNodes = SKILL_TREE_NODES.filter((n) => n.branch === 'bartender' && n.handbookPage === 'left');
    const rightNodes = SKILL_TREE_NODES.filter((n) => n.branch === 'bartender' && n.handbookPage === 'right');

    const renderPageGrid = (nodes, container) => {
      container.innerHTML = '';
      container.classList.add('is-icon-grid');
      const majors = nodes.filter((n) => !n.isMinor);
      const minors = nodes.filter((n) => n.isMinor);

      for (const node of majors) {
        const rank = this.storage.getSkillRank(node.id);
        const cost = this.storage.getSkillCost(node.id);
        const isMax = rank >= node.maxRank;
        const canBuy = this.storage.canBuySkill(node.id);
        const isSelected = this.selectedHandbookSkillId === node.id;

        const btn = document.createElement('button');
        btn.className = 'hb-stat-card icon-only-card';
        if (node.isKeystone) btn.classList.add('keystone');
        if (isMax) btn.classList.add('maxed');
        else if (canBuy) btn.classList.add('can-buy');
        else if (!canSpend) btn.classList.add('xp-locked');
        if (isSelected) btn.classList.add('selected');

        const statusTxt = isMax
          ? `✓`
          : !canSpend
          ? `🔒${cost}`
          : `${rank}/${node.maxRank} • ${cost} XP`;

        btn.dataset.skillId = node.id;
        btn.innerHTML = `
          <span class="hb-stat-ico">${getSvgIcon(node.icon)}</span>
          <span class="hb-stat-rank">${statusTxt}</span>
        `;

        btn.addEventListener('click', () => {
          this.sfx.playClick();
          this.selectedHandbookSkillId = node.id;
          this.highlightSelectedHandbookNode();
          this.renderHandbookDetail(node);
        });
        btn.addEventListener('dblclick', () => {
          this.selectedHandbookSkillId = node.id;
          if (this.storage.canBuySkill(node.id)) {
            this.buySkillAndRefresh(node);
          } else {
            this.highlightSelectedHandbookNode();
            this.renderHandbookDetail(node);
          }
        });
        btn.addEventListener('mouseenter', (e) => {
          const statList = this.getSkillNumericStats(node, rank);
          const costNote = isMax
            ? '<span style="color:#7ef59b">✓ MAX</span>'
            : !canSpend
            ? `<span style="color:#d8a8ff">🔒 ${cost} XP</span>`
            : `<span style="color:#e9d5ff">${rank}/${node.maxRank} • ${cost} XP</span>`;
          this.showSkillHoverTooltip(e.clientX, e.clientY, node, rank, statList, costNote);
        });
        btn.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
        btn.addEventListener('mouseleave', () => this.hideTooltip());
        container.appendChild(btn);
      }

      if (minors.length > 0) {
        const divider = document.createElement('div');
        divider.className = 'hb-minor-heading';
        divider.textContent = '★ 1–3 XP';
        container.appendChild(divider);

        const mWrap = document.createElement('div');
        mWrap.className = 'hb-minor-chips is-icon-chips';
        for (const node of minors) {
          const rank = this.storage.getSkillRank(node.id);
          const cost = this.storage.getSkillCost(node.id);
          const isMax = rank >= node.maxRank;
          const canBuy = this.storage.canBuySkill(node.id);
          const isSelected = this.selectedHandbookSkillId === node.id;

          const chip = document.createElement('button');
          chip.className = 'hb-minor-chip icon-only-chip';
          if (isMax) chip.classList.add('maxed');
          else if (canBuy) chip.classList.add('can-buy');
          else if (!canSpend) chip.classList.add('xp-locked');
          if (isSelected) chip.classList.add('selected');
          chip.dataset.skillId = node.id;
          chip.innerHTML = `
            <span class="hb-mc-ico">${getSvgIcon(pickUpgradeIcon(node, node.icon))}</span>
            <span class="hb-mc-cost">${isMax ? '✓' : !canSpend ? `🔒${cost}` : `${cost}`}</span>
          `;
          chip.addEventListener('click', () => {
            this.sfx.playClick();
            this.selectedHandbookSkillId = node.id;
            this.highlightSelectedHandbookNode();
            this.renderHandbookDetail(node);
          });
          chip.addEventListener('dblclick', () => {
            this.selectedHandbookSkillId = node.id;
            if (this.storage.canBuySkill(node.id)) this.buySkillAndRefresh(node);
            else {
              this.highlightSelectedHandbookNode();
              this.renderHandbookDetail(node);
            }
          });
          chip.addEventListener('mouseenter', (e) => {
            const statList = this.getSkillNumericStats(node, rank);
            const costNote = isMax
              ? '<span style="color:#7ef59b">✓ MAX</span>'
              : !canSpend
              ? `<span style="color:#d8a8ff">🔒 ${cost} XP</span>`
              : `<span style="color:#e9d5ff">${cost} XP</span>`;
            this.showSkillHoverTooltip(e.clientX, e.clientY, node, rank, statList, costNote);
          });
          chip.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
          chip.addEventListener('mouseleave', () => this.hideTooltip());
          mWrap.appendChild(chip);
        }
        container.appendChild(mWrap);
      }
    };

    renderPageGrid(leftNodes, this.el.hbNodesLeft);
    renderPageGrid(rightNodes, this.el.hbNodesRight);

    const activeNode = byId[this.selectedHandbookSkillId] || byId.furgeLeptek;
    if (activeNode) this.renderHandbookDetail(activeNode);
  }

  renderHandbookDetail(node) {
    const rank = this.storage.getSkillRank(node.id);
    const isMax = rank >= node.maxRank;
    const cost = this.storage.getSkillCost(node.id);
    const canSpend = this.storage.canSpendXpNow();
    const canBuy = this.storage.canBuySkill(node.id);
    const statList = this.getSkillNumericStats(node, rank);
    const expanded = this.handbookDetailsExpanded;

    const pipsHtml =
      node.maxRank > 1
        ? `<div class="si-rank-pips">${Array.from({ length: node.maxRank }, (_, i) => `<span class="si-pip ${i < rank ? 'filled' : i === rank && !isMax ? 'next' : ''}"></span>`).join('')} <span class="si-rank-txt">${rank} / ${node.maxRank}</span></div>`
        : `<div class="si-rank-pips"><span class="si-rank-txt">${isMax ? '✓' : '0 / 1'}</span></div>`;

    const lockNote =
      !isMax && !canSpend
        ? '<div class="si-req-box is-locked">🔒 Új kocsmánál költhető</div>'
        : '';

    const chipsHtml = statList.map((s) => `<span class="si-stat-chip">${s}</span>`).join('');

    this.el.handbookDetailBar.innerHTML = `
      <div class="si-card ${node.isKeystone ? 'is-keystone' : ''} ${isMax ? 'is-maxed' : ''}">
        <div class="si-top-meta">
          ${pipsHtml}
          <span class="si-cost-pill ${isMax ? 'maxed' : 'xp'}">${isMax ? 'MAX ✓' : `${cost} XP`}</span>
        </div>

        <div class="si-artwork-stage">
          <div class="si-art-frame">
            <div class="si-art-svg">${getSvgIcon(pickUpgradeIcon(node, node.icon))}</div>
          </div>
        </div>

        <div class="si-stat-chips">${chipsHtml}</div>

        <button type="button" id="btn-hb-details-toggle" class="si-details-toggle-btn ${expanded ? 'is-open' : ''}">
          Részletek ${expanded ? '▴' : '▾'}
        </button>

        ${
          expanded
            ? `<div class="si-effect-box si-details-expanded">
                <div class="si-details-title">${node.name}</div>
                <div class="si-effect-text">${node.effectText(rank)}</div>
              </div>`
            : ''
        }

        ${lockNote}

        <div class="si-footer">
          <button id="btn-buy-handbook-skill" class="iron-btn hirnev-btn si-buy-btn" ${!canBuy ? 'disabled' : ''}>
            ${
              isMax
                ? 'MAX ✓'
                : !canSpend
                ? '🔒'
                : `${cost} XP`
            }
          </button>
          ${canBuy ? '<div class="si-dblclick-hint">Dupla klikk az ikonon</div>' : ''}
        </div>
      </div>
    `;

    const toggleBtn = document.getElementById('btn-hb-details-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.sfx.playClick();
        this.handbookDetailsExpanded = !this.handbookDetailsExpanded;
        this.renderHandbookDetail(node);
      });
    }
    const buyBtn = document.getElementById('btn-buy-handbook-skill');
    if (buyBtn && canBuy) {
      buyBtn.addEventListener('click', () => this.buySkillAndRefresh(node));
    }
  }

  renderSkillTree() {
    this.el.skillHirnevVal.textContent = this.storage.getHirnev();
    this.el.stCanvasSvg.innerHTML = '';
    this.el.stCanvasNodes.innerHTML = '';

    for (const tabBtn of this.el.stFolderTabs) {
      tabBtn.classList.toggle('active', tabBtn.dataset.stTab === this.activeSkillTab);
    }

    const byId = Object.fromEntries(SKILL_TREE_NODES.map((n) => [n.id, n]));
    const svgParts = [
      `<defs>
        <filter id="stGoldGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.6" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>`,
    ];

    const addPipe = (d, active, locked = false, width = 8, isRedString = false) => {
      const outer = locked ? '#4a3a2c' : isRedString ? '#6e1612' : active ? '#6b3e08' : '#785a2e';
      const inner = locked ? '#9e8d7c' : isRedString ? (active ? '#ff5545' : '#c9382b') : active ? '#ffe57d' : '#c9a663';
      const glow = active && !locked ? ' filter="url(#stGoldGlow)"' : '';
      svgParts.push(
        `<path d="${d}" fill="none" stroke="${outer}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`,
        `<path d="${d}" fill="none" stroke="${inner}" stroke-width="${Math.max(3, width - 3.6)}" stroke-linecap="round" stroke-linejoin="round"${glow}/>`
      );
    };

    // ===== 1. FÜL: ARZENÁL & KOMBÓK (5 oszlop torony-alapok + 6 szinergia-kombó + 30 passzív mikro-buff!) =====
    this.el.stCanvasNodes.classList.toggle('is-turrets-mode', this.activeSkillTab === 'turrets');
    this.el.stCanvasNodes.parentElement?.classList.toggle('is-turrets-wrap', this.activeSkillTab === 'turrets');
    this.el.stCanvasSvg.classList.toggle('hidden', this.activeSkillTab === 'turrets');
    if (this.el.stMinorStrip) {
      this.el.stMinorStrip.innerHTML = '';
      this.el.stMinorStrip.classList.add('hidden');
    }

    if (this.activeSkillTab === 'arsenal') {
      const LANES_X = [10, 30, 50, 70, 90];
      const LANE_LABELS = ['Sörágyú', 'Állomások', 'Pálinkatapult', 'Koktél', 'Rum'];
      const TIERS_Y = [18, 41, 64, 87];

      const getArsenalPos = (node) => {
        if (node.branch === 'arsenal') {
          return { x: LANES_X[node.lane], y: TIERS_Y[node.tier] };
        }
        const x = (LANES_X[node.bridgeBetween[0]] + LANES_X[node.bridgeBetween[1]]) / 2;
        const t = node.bridgeTier;
        const lo = Math.max(0, Math.min(2, Math.floor(t)));
        const frac = t - lo;
        const y = TIERS_Y[lo] + (TIERS_Y[lo + 1] - TIERS_Y[lo]) * frac;
        return { x, y };
      };

      // 5 oszlopcímke a pergamen tetején
      LANE_LABELS.forEach((lbl, idx) => {
        const hdr = document.createElement('div');
        hdr.className = 'st-lane-header';
        hdr.style.left = `${LANES_X[idx]}%`;
        hdr.textContent = lbl;
        this.el.stCanvasNodes.appendChild(hdr);
      });

      const tabNodes = SKILL_TREE_NODES.filter((n) => n.branch === 'arsenal' || n.branch === 'synergy');
      for (const node of tabNodes) {
        const p = getArsenalPos(node);
        const x2 = p.x * 8;
        const y2 = p.y * 4.2;
        if (node.branch === 'arsenal') {
          for (const reqId of node.requires) {
            const parent = byId[reqId];
            if (!parent) continue;
            const pp = getArsenalPos(parent);
            const x1 = pp.x * 8;
            const y1 = pp.y * 4.2;
            const active = this.storage.getSkillRank(reqId) > 0;
            addPipe(`M ${x1} ${y1} L ${x2} ${y2}`, active, !active, 7.2, true);
          }
        } else {
          const allMet = this.storage.meetsNodeRequirements(node);
          for (const reqId of node.requires) {
            const parent = byId[reqId];
            if (!parent) continue;
            const pp = getArsenalPos(parent);
            const x1 = pp.x * 8;
            const y1 = pp.y * 4.2;
            const active = allMet || this.storage.getSkillRank(node.id) > 0;
            addPipe(`M ${x1} ${y1} L ${x1} ${y2} L ${x2} ${y2}`, active, !allMet, 6.4, false);
          }
        }
      }
      this.el.stCanvasSvg.innerHTML = svgParts.join('');

      for (const node of tabNodes) {
        const rank = this.storage.getSkillRank(node.id);
        const cost = this.storage.getSkillCost(node.id);
        const isMax = rank >= node.maxRank;
        const canBuy = this.storage.canBuySkill(node.id);
        const meetsReqs = this.storage.meetsNodeRequirements(node);
        const pos = getArsenalPos(node);

        const btn = document.createElement('button');
        btn.className = node.branch === 'synergy' ? 'st-syn-bridge' : 'st-sq-node';
        if (node.unlocksTower) btn.classList.add('st-unlock-node');
        if (isMax) btn.classList.add('maxed');
        else if (canBuy) btn.classList.add('can-buy');
        if (!meetsReqs) btn.classList.add('locked-req');
        if (this.selectedSkillId === node.id) btn.classList.add('selected');
        btn.style.left = `${pos.x}%`;
        btn.style.top = `${pos.y}%`;
        btn.dataset.skillId = node.id;

        if (node.branch === 'synergy') {
          btn.classList.add('icon-only-syn');
          let subLine = isMax ? '✓' : !meetsReqs ? `🔒${cost}H` : `${cost}H`;
          btn.innerHTML = `
            <div class="st-syn-ico">${getSvgIcon(node.icon)}</div>
            <span class="st-node-price-tag">${subLine}</span>
          `;
        } else {
          const priceLabel = isMax ? '✓' : !meetsReqs ? '🔒' : node.unlocksTower ? `🔓 ${cost}H` : `${cost}H`;
          btn.innerHTML = `
            <div class="st-sq-inner">${getSvgIcon(node.icon)}</div>
            <span class="st-node-price-tag">${priceLabel}</span>
          `;
        }

        btn.addEventListener('click', () => {
          this.sfx.playClick();
          this.selectedSkillId = node.id;
          this.highlightSelectedSkillNode();
          this.renderSkillDetail(node);
        });
        btn.addEventListener('dblclick', () => {
          this.selectedSkillId = node.id;
          if (this.storage.canBuySkill(node.id)) this.buySkillAndRefresh(node);
          else {
            this.highlightSelectedSkillNode();
            this.renderSkillDetail(node);
          }
        });
        btn.addEventListener('mouseenter', (e) => {
          const statList = this.getSkillNumericStats(node, rank);
          const statusNote = isMax
            ? '<span style="color:#7ef59b">✓ Aktív</span>'
            : !meetsReqs
            ? `<span style="color:#f5c882">🔒 ${cost} Hírnév</span>`
            : `<span style="color:#ffd866">${cost} Hírnév</span>`;
          this.showSkillHoverTooltip(e.clientX, e.clientY, node, rank, statList, statusNote);
        });
        btn.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
        btn.addEventListener('mouseleave', () => this.hideTooltip());
        this.el.stCanvasNodes.appendChild(btn);
      }

      // 30 apró passzív Arzenál finomhangolás az 1. fül alján (in-game nem jelennek meg!)
      if (this.el.stMinorStrip) {
        const minors = SKILL_TREE_NODES.filter((n) => n.branch === 'arsenalMinor');
        const unlockedCnt = minors.filter((n) => this.storage.getSkillRank(n.id) > 0).length;
        this.el.stMinorStrip.classList.remove('hidden');

        const head = document.createElement('div');
        head.className = 'st-minor-head';
        head.innerHTML = `<strong>★ Apró Arzenál Finomhangolások (${unlockedCnt}/${minors.length})</strong><span>Olcsó passzív +1–3% buffok • In-game nem foglalnak helyet</span>`;
        this.el.stMinorStrip.appendChild(head);

        const colsWrap = document.createElement('div');
        colsWrap.className = 'st-minor-cols';
        for (let lane = 0; lane < 5; lane++) {
          const laneNodes = minors.filter((n) => !n.isGlobalMinor && n.lane === lane);
          const colEl = document.createElement('div');
          colEl.className = 'st-minor-col';
          for (const mn of laneNodes) {
            colEl.appendChild(this.createMinorChipButton(mn));
          }
          colsWrap.appendChild(colEl);
        }
        this.el.stMinorStrip.appendChild(colsWrap);

        const globRow = document.createElement('div');
        globRow.className = 'st-minor-global-row';
        const globLabel = document.createElement('span');
        globLabel.className = 'st-minor-glob-lbl';
        globLabel.textContent = 'Globális:';
        globRow.appendChild(globLabel);
        for (const gn of minors.filter((n) => n.isGlobalMinor)) {
          globRow.appendChild(this.createMinorChipButton(gn));
        }
        this.el.stMinorStrip.appendChild(globRow);
      }
    }

    // ===== 2. FÜL: VERTIKÁLIS TORONY FEJLŐDÉSI FA (KÖZÖS TÖRZS 1->2 -> 3-ÁGÚ VÁLASZTÁS -> 4->5 + PASSZÍV MIKRO-BUFFOK!) =====
    if (this.activeSkillTab === 'turrets') {
      const activeTid = TURRET_SKILL_IDS.includes(this.activeTurretTreeId)
        ? this.activeTurretTreeId
        : 'sorcsap';
      this.activeTurretTreeId = activeTid;

      const picker = document.createElement('div');
      picker.className = 'st-turret-picker';
      for (const tid of TURRET_SKILL_IDS) {
        const tSpec = TOWERS[tid];
        const unlockedBase = this.storage.isTowerUnlocked(tid);
        const totalCnt = this.storage.getTurretTreeUnlockedAll(tid);
        const mileCnt = this.storage.getTurretPathUnlockCount(tid);
        const pBtn = document.createElement('button');
        pBtn.className = `st-turret-pick-btn ${tid === activeTid ? 'active' : ''} ${!unlockedBase ? 'base-locked' : ''}`;
        pBtn.innerHTML = `
          <span class="st-tp-pick-ico">${getSvgIcon(tid)}</span>
          <span class="st-tp-pick-meta">
            <strong>${tSpec.shortName}</strong>
            <small>${unlockedBase ? `${totalCnt}/22 csomópont • ${mileCnt}/11 mérföldkő` : '🔒 Zárolva (1. fül)'}</small>
          </span>
        `;
        pBtn.addEventListener('click', () => {
          this.sfx.playPageFlip();
          this.activeTurretTreeId = tid;
          this.selectedSkillId = `tp_${tid}_tm0`;
          this.renderSkillTree();
        });
        picker.appendChild(pBtn);
      }
      this.el.stCanvasNodes.appendChild(picker);

      const baseUnlocked = this.storage.isTowerUnlocked(activeTid);
      if (!baseUnlocked) {
        const warn = document.createElement('div');
        warn.className = 'st-tp-lock-banner';
        warn.innerHTML = `
          <span>🔒 A(z) <strong>${TOWERS[activeTid].name}</strong> alap tornyát előbb fel kell oldanod az <strong>1. ARZENÁL &amp; KOMBÓK</strong> fülön!</span>
          <button type="button" class="st-tp-jump-btn">Ugrás az 1. fülre ➔</button>
        `;
        warn.querySelector('.st-tp-jump-btn')?.addEventListener('click', () => {
          this.sfx.playPageFlip();
          this.activeSkillTab = 'arsenal';
          this.selectedSkillId =
            activeTid === 'palinka'
              ? 'pal_t1'
              : activeTid === 'koktel'
              ? 'kok_t1'
              : 'rum_t1';
          this.renderSkillTree();
        });
        this.el.stCanvasNodes.appendChild(warn);
      }

      const legend = document.createElement('div');
      legend.className = 'st-tp-legend';
      legend.innerHTML = `
        <span><i class="leg-dot minor"></i> <strong>Apró passzív buff:</strong> Olcsó +2–4% stat (in-game nem jelenik meg)</span>
        <span><i class="leg-dot mile"></i> <strong>Mérföldkő (1–5. szint):</strong> In-game Aranyért megvehető — 2. szint után <strong>3 ágból 1-et választasz</strong>, majd fejleszted 4–5. szintre!</span>
      `;
      this.el.stCanvasNodes.appendChild(legend);

      const makeVNodeEl = (entry) => {
        const node = byId[entry.id];
        if (!node) return null;
        const rank = this.storage.getSkillRank(node.id);
        const isMax = rank >= node.maxRank;
        const canBuy = this.storage.canBuySkill(node.id);
        const meetsReqs = this.storage.meetsNodeRequirements(node);
        const isSelected = this.selectedSkillId === node.id;

        const wrap = document.createElement('div');
        const card = document.createElement('button');

        if (entry.kind === 'minor') {
          const m = entry.data;
          const ico = pickUpgradeIcon(node, activeTid);
          wrap.className = 'st-vt-node-row is-minor-row icon-only-vt';
          card.className = 'st-circ-node st-vt-circ-minor';
          if (isMax) card.classList.add('maxed');
          else if (canBuy) card.classList.add('can-buy');
          if (!meetsReqs) card.classList.add('locked-req');
          if (isSelected) card.classList.add('selected');
          card.dataset.skillId = node.id;
          card.innerHTML = `
            <div class="st-circ-inner">${getSvgIcon(ico)}</div>
            <span class="st-node-price-tag">${isMax ? '✓' : !meetsReqs ? '🔒' : `${m.cost}H`}</span>
          `;
          wrap.appendChild(card);
        } else {
          const ts = entry.data;
          const ico = pickUpgradeIcon(ts, activeTid);
          wrap.className = 'st-vt-node-row is-mile-row icon-only-vt';
          card.className = 'st-circ-node st-vt-circ-mile';
          if (ts.tier === 3) card.classList.add('is-spec-pick');
          if (ts.tier === 5) card.classList.add('is-ultimate');
          if (isMax) card.classList.add('maxed');
          else if (canBuy) card.classList.add('can-buy');
          if (!meetsReqs) card.classList.add('locked-req');
          if (isSelected) card.classList.add('selected');
          card.dataset.skillId = node.id;

          const badgeTxt = isMax
            ? '✓'
            : !meetsReqs
            ? `🔒${ts.hirnevCost}H`
            : `${ts.hirnevCost}H`;

          card.innerHTML = `
            <span class="st-vtc-tier-pill">${ts.tier}.</span>
            <span class="st-vtc-gold-pill" title="Meccs közbeni Arany ár">${ts.goldCost}g</span>
            <div class="st-circ-inner">${getSvgIcon(ico)}</div>
            <span class="st-node-price-tag">${badgeTxt}</span>
          `;
          wrap.appendChild(card);
        }

        card.addEventListener('click', () => {
          this.sfx.playClick();
          this.selectedSkillId = node.id;
          this.highlightSelectedSkillNode();
          this.renderSkillDetail(node);
        });
        card.addEventListener('dblclick', () => {
          this.selectedSkillId = node.id;
          if (this.storage.canBuySkill(node.id)) this.buySkillAndRefresh(node);
          else {
            this.highlightSelectedSkillNode();
            this.renderSkillDetail(node);
          }
        });
        card.addEventListener('mouseenter', (e) => {
          const statList = this.getSkillNumericStats(node, rank);
          const costVal = this.storage.getSkillCost(node.id);
          const goldPart = entry.kind !== 'minor' && entry.data?.goldCost ? ` • ${entry.data.goldCost}g` : '';
          const statusNote = isMax
            ? `<span style="color:#7ef59b">✓ Aktív${goldPart}</span>`
            : !meetsReqs
            ? `<span style="color:#f5c882">🔒 ${costVal} Hírnév${goldPart}</span>`
            : `<span style="color:#ffd866">${costVal} Hírnév${goldPart}</span>`;
          this.showSkillHoverTooltip(e.clientX, e.clientY, node, rank, statList, statusNote);
        });
        card.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
        card.addEventListener('mouseleave', () => this.hideTooltip());
        return { el: wrap, isMax };
      };

      const vTree = document.createElement('div');
      vTree.className = 'st-vtree-wrap';

      // 1. KÖZÖS TÖRZS (Fentről lefelé középen: tm0 -> 1. SZINT -> tm1 -> 2. SZINT)
      const trunkBox = document.createElement('div');
      trunkBox.className = 'st-vtree-trunk';
      const trunkTitle = document.createElement('div');
      trunkTitle.className = 'st-vt-trunk-tag';
      trunkTitle.textContent = `KÖZÖS TÖRZS — ${TOWERS[activeTid].name.toUpperCase()} (1. → 2. SZINT)`;
      trunkBox.appendChild(trunkTitle);

      const trunkSeq = getTurretTrunkSequence(activeTid);
      trunkSeq.forEach((entry, idx) => {
        const built = makeVNodeEl(entry);
        if (!built) return;
        trunkBox.appendChild(built.el);
        if (idx < trunkSeq.length - 1) {
          const pipe = document.createElement('div');
          pipe.className = `st-vt-pipe ${built.isMax ? 'lit' : ''}`;
          trunkBox.appendChild(pipe);
        }
      });
      vTree.appendChild(trunkBox);

      // 2. 3-IRÁNYÚ ELÁGAZÁS (SVG fork csatlakozó T2 -> A / B / C!)
      const t2Unlocked = this.storage.isTurretTrunkTierUnlocked(activeTid, 2);
      const forkEl = document.createElement('div');
      forkEl.className = `st-vtree-fork ${t2Unlocked ? 'lit' : ''}`;
      forkEl.innerHTML = `
        <svg class="st-vtree-fork-svg" viewBox="0 0 600 44" preserveAspectRatio="none">
          <path d="M 300 0 L 300 20 M 100 20 L 500 20 M 100 20 L 100 44 M 300 20 L 300 44 M 500 20 L 500 44" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <div class="st-vtree-fork-pill">3. SZINTEN VÁLASSZ 1 SPECIALIZÁCIÓT A 3 KÖZÜL → MAJD FEJLESZD 4–5. SZINTRE!</div>
      `;
      vTree.appendChild(forkEl);

      // 3. 3 VERTIKÁLIS SPECIALIZÁCIÓS OSZLOP (ÁG A | ÁG B | ÁG C: m1 -> 3. SZ. -> m2 -> 4. SZ. -> m3 -> 5. SZ.)
      const cols = document.createElement('div');
      cols.className = 'st-vtree-branches';
      const cfg = TOWER_UPGRADE_PATHS[activeTid];

      for (const pKey of PATH_KEYS) {
        const pDef = cfg[pKey];
        const bSeq = getTurretBranchSequence(activeTid, pKey);
        const unlockedInBranch = bSeq.filter((e) => this.storage.getSkillRank(e.id) > 0).length;

        const col = document.createElement('div');
        col.className = 'st-vtree-col';
        col.style.setProperty('--path-accent', pDef.color);

        const colHead = document.createElement('div');
        colHead.className = 'st-vtree-col-head';
        colHead.innerHTML = `
          <span class="st-tp-path-badge">${pKey} ÁG • ${unlockedInBranch}/6</span>
          <strong>${pDef.name}</strong>
          <small>${pDef.subtitle}</small>
        `;
        col.appendChild(colHead);

        bSeq.forEach((entry, idx) => {
          const built = makeVNodeEl(entry);
          if (!built) return;
          col.appendChild(built.el);
          if (idx < bSeq.length - 1) {
            const pipe = document.createElement('div');
            pipe.className = `st-vt-pipe ${built.isMax ? 'lit' : ''}`;
            col.appendChild(pipe);
          }
        });

        cols.appendChild(col);
      }

      vTree.appendChild(cols);
      this.el.stCanvasNodes.appendChild(vTree);
    }

    // ===== 2. FÜL: KOCSMA FELÚJÍTÁSA (balról jobbra ágazó 3D felújítási lánc, pontosan a tervrajz szerint!) =====
    if (this.activeSkillTab === 'tavern') {
      const tabNodes = SKILL_TREE_NODES.filter((n) => n.branch === 'tavern');
      const connectOrtho = (fromId, toId) => {
        const a = byId[fromId];
        const b = byId[toId];
        if (!a || !b) return;
        const x1 = a.pos.x * 8;
        const y1 = a.pos.y * 4.2;
        const x2 = b.pos.x * 8;
        const y2 = b.pos.y * 4.2;
        const midX = (x1 + x2) / 2;
        const fromUnlocked = this.storage.getSkillRank(fromId) > 0;
        const toUnlocked = this.storage.getSkillRank(toId) > 0;
        const active = fromUnlocked || toUnlocked;
        const locked = !this.storage.getSkillRank(b.requires[0] || fromId);
        const d =
          Math.abs(y1 - y2) < 2
            ? `M ${x1} ${y1} L ${x2} ${y2}`
            : `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
        addPipe(d, active, locked && !toUnlocked, 9);
      };

      // Padlódeszkák -> Mosdó (lefelé) + Arany Tükör (fent), Asztalok, Söntéspult
      connectOrtho('padloDeszkak', 'mosdo');
      connectOrtho('padloDeszkak', 'tukor');
      connectOrtho('padloDeszkak', 'asztalok');
      connectOrtho('padloDeszkak', 'sontespult');
      // Arany Tükör -> Csillárok (előkelőbb kocsma!), Söntéspult -> Házirend & Dorong
      connectOrtho('tukor', 'csillarok');
      connectOrtho('sontespult', 'hazirend');
      // Csillárok, Asztalok, Söntéspult -> Kandalló
      connectOrtho('csillarok', 'kandallo');
      connectOrtho('asztalok', 'kandallo');
      connectOrtho('sontespult', 'kandallo');
      // Kandalló -> VIP Különterem, Bársonyos Székek & Pincehelyiség
      connectOrtho('kandallo', 'unlockVip');
      connectOrtho('kandallo', 'barsonySzek');
      connectOrtho('kandallo', 'unlockCellar');

      this.el.stCanvasSvg.innerHTML = svgParts.join('');
      this.renderCircularFlowNodes(tabNodes);

      // 15 apró passzív Kocsma-karbantartás buff a 3D felújítási tervrajzok alatt!
      if (this.el.stMinorStrip) {
        const tMinors = SKILL_TREE_NODES.filter((n) => n.branch === 'tavernMinor');
        const unlockedCnt = tMinors.filter((n) => this.storage.getSkillRank(n.id) > 0).length;
        this.el.stMinorStrip.classList.remove('hidden');

        const head = document.createElement('div');
        head.className = 'st-minor-head';
        head.innerHTML = `<strong>★ Apró Kocsma-karbantartás Buffok (${unlockedCnt}/${tMinors.length})</strong><span>Olcsó passzív +2–3% buffok a felújításokhoz kapcsolva</span>`;
        this.el.stMinorStrip.appendChild(head);

        const grid = document.createElement('div');
        grid.className = 'st-minor-grid';
        for (const tm of tMinors) {
          grid.appendChild(this.createMinorChipButton(tm));
        }
        this.el.stMinorStrip.appendChild(grid);
      }
    }

    const activeNode = byId[this.selectedSkillId] || byId.padloDeszkak || SKILL_TREE_NODES[0];
    if (activeNode) this.renderSkillDetail(activeNode);
  }

  createMinorChipButton(node) {
    const rank = this.storage.getSkillRank(node.id);
    const cost = this.storage.getSkillCost(node.id);
    const isMax = rank >= node.maxRank;
    const canBuy = this.storage.canBuySkill(node.id);
    const meetsReqs = this.storage.meetsNodeRequirements(node);
    const isSelected = this.selectedSkillId === node.id;

    const btn = document.createElement('button');
    btn.className = 'st-minor-chip icon-only-chip';
    if (isMax) btn.classList.add('maxed');
    else if (canBuy) btn.classList.add('can-buy');
    if (!meetsReqs) btn.classList.add('locked-req');
    if (isSelected) btn.classList.add('selected');
    btn.dataset.skillId = node.id;
    btn.innerHTML = `
      <span class="st-mc-ico">${getSvgIcon(pickUpgradeIcon(node, node.icon))}</span>
      <span class="st-mc-cost">${isMax ? '✓' : !meetsReqs ? `🔒${cost}` : `${cost}H`}</span>
    `;
    btn.addEventListener('click', () => {
      this.sfx.playClick();
      this.selectedSkillId = node.id;
      this.highlightSelectedSkillNode();
      this.renderSkillDetail(node);
    });
    btn.addEventListener('dblclick', () => {
      this.selectedSkillId = node.id;
      if (this.storage.canBuySkill(node.id)) this.buySkillAndRefresh(node);
      else {
        this.highlightSelectedSkillNode();
        this.renderSkillDetail(node);
      }
    });
    btn.addEventListener('mouseenter', (e) => {
      const statList = this.getSkillNumericStats(node, rank);
      const statusNote = isMax
        ? '<span style="color:#7ef59b">✓ Aktív</span>'
        : !meetsReqs
        ? `<span style="color:#f5c882">🔒 ${cost} Hírnév</span>`
        : `<span style="color:#ffd866">${cost} Hírnév</span>`;
      this.showSkillHoverTooltip(e.clientX, e.clientY, node, rank, statList, statusNote);
    });
    btn.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
    btn.addEventListener('mouseleave', () => this.hideTooltip());
    return btn;
  }

  renderCircularFlowNodes(nodes) {
    for (const node of nodes) {
      const rank = this.storage.getSkillRank(node.id);
      const cost = this.storage.getSkillCost(node.id);
      const isMax = rank >= node.maxRank;
      const canBuy = this.storage.canBuySkill(node.id);
      const missingReq = node.requires.find((req) => this.storage.getSkillRank(req) <= 0);

      const wrap = document.createElement('div');
      wrap.className = 'st-flow-node-wrap';
      wrap.style.left = `${node.pos.x}%`;
      wrap.style.top = `${node.pos.y}%`;

      const btn = document.createElement('button');
      btn.className = 'st-circ-node';
      if (node.unlocksAbility && rank === 0) btn.classList.add('st-unlock-node');
      if (isMax) btn.classList.add('maxed');
      else if (canBuy) btn.classList.add('can-buy');
      if (missingReq) btn.classList.add('locked-req');
      if (this.selectedSkillId === node.id) btn.classList.add('selected');
      btn.dataset.skillId = node.id;

      const badgeText = isMax
        ? '✓'
        : missingReq
        ? '🔒'
        : node.unlocksAbility && rank === 0
        ? `🔓 ${cost}H`
        : node.maxRank > 1
        ? `${rank}/${node.maxRank} • ${cost}H`
        : `${cost}H`;

      btn.innerHTML = `
        <div class="st-circ-inner">${getSvgIcon(node.icon)}</div>
        <span class="st-node-price-tag">${badgeText}</span>
      `;

      btn.addEventListener('click', () => {
        this.sfx.playClick();
        this.selectedSkillId = node.id;
        this.highlightSelectedSkillNode();
        this.renderSkillDetail(node);
      });
      btn.addEventListener('dblclick', () => {
        this.selectedSkillId = node.id;
        if (this.storage.canBuySkill(node.id)) this.buySkillAndRefresh(node);
        else {
          this.highlightSelectedSkillNode();
          this.renderSkillDetail(node);
        }
      });
      btn.addEventListener('mouseenter', (e) => {
        const statList = this.getSkillNumericStats(node, rank);
        const statusNote = isMax
          ? '<span style="color:#7ef59b">✓ MAX</span>'
          : missingReq
          ? `<span style="color:#f5c882">🔒 ${cost} Hírnév</span>`
          : `<span style="color:#ffd866">${node.maxRank > 1 ? `${rank}/${node.maxRank} • ` : ''}${cost} Hírnév</span>`;
        this.showSkillHoverTooltip(e.clientX, e.clientY, node, rank, statList, statusNote);
      });
      btn.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      btn.addEventListener('mouseleave', () => this.hideTooltip());

      wrap.appendChild(btn);
      this.el.stCanvasNodes.appendChild(wrap);
    }
  }

  // Tiszta, számszerű statisztika-chipek bármely mod / passiveBonus objektumból
  formatModsToStats(mods, fallbackShort = '') {
    const out = [];
    if (mods && typeof mods === 'object') {
      const pct = (v) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}%`;
      const multPct = (m) => {
        const d = Math.round((m - 1) * 100);
        return `${d >= 0 ? '+' : ''}${d}%`;
      };
      if (mods.dmgMult && mods.dmgMult !== 1) out.push(`${multPct(mods.dmgMult)} erő`);
      if (mods.tolMult && mods.tolMult !== 1) out.push(`${multPct(mods.tolMult)} pajzsbontás`);
      if (mods.rateMult && mods.rateMult !== 1) out.push(`${multPct(mods.rateMult)} tűzgyorsaság`);
      if (mods.rangeMult && mods.rangeMult !== 1) out.push(`${multPct(mods.rangeMult)} hatótáv`);
      if (mods.splashMult && mods.splashMult !== 1) out.push(`${multPct(mods.splashMult)} területi sugár`);
      if (mods.splashRadius) out.push(`${mods.splashRadius}m robbanás`);
      if (mods.multiShot && mods.multiShot > 1) out.push(`${mods.multiShot}× lövedék`);
      if (mods.burstCount && mods.burstCount > 1) out.push(`${mods.burstCount}× sorozat`);
      if (mods.rollDistance) out.push(`${mods.rollDistance}m gurulás`);
      if (mods.rollDistanceAdd) out.push(`+${mods.rollDistanceAdd}m gurulás`);
      if (mods.critChance) out.push(`${Math.round(mods.critChance * 100)}% krit (${mods.critMult || 2}×)`);
      if (mods.slowFactor && mods.slowFactor < 1) {
        const sp = Math.round((1 - mods.slowFactor) * 100);
        out.push(`-${sp}% sebesség (${(mods.slowDuration || 2.2).toFixed(1)} mp)`);
      }
      if (mods.stunDuration) out.push(`${mods.stunDuration.toFixed(1)} mp bénítás`);
      if (mods.knockback) out.push(`${mods.knockback.toFixed(1)}m hátralökés`);
      if (mods.revealRadius) out.push(`${mods.revealRadius}m szkenner`);
      if (mods.bonusGoldMult && mods.bonusGoldMult !== 1) out.push(`${multPct(mods.bonusGoldMult)} Arany`);
      if (mods.markVulnMult && mods.markVulnMult !== 1) out.push(`${multPct(mods.markVulnMult)} sebezhetőség`);
      if (mods.shatterThreshold) out.push(`<${Math.round(mods.shatterThreshold * 100)}% azonnali pajzstörés`);
      if (mods.bossMelosMult && mods.bossMelosMult !== 1) out.push(`${multPct(mods.bossMelosMult)} Melós/Boss erő`);
      if (mods.nobleBonusMult && mods.nobleBonusMult !== 1) out.push(`${multPct(mods.nobleBonusMult)} Nemes/Báró erő`);

      // Passzív mikro-buff mezők
      const tPrefix = mods.turretId ? `${TOWERS[mods.turretId]?.shortName || mods.turretId} ` : '';
      if (mods.tDmgPct) out.push(`${pct(mods.tDmgPct)} ${tPrefix}erő`);
      if (mods.tRatePct) out.push(`${pct(mods.tRatePct)} ${tPrefix}gyorsaság`);
      if (mods.tRangePct) out.push(`${pct(mods.tRangePct)} ${tPrefix}hatótáv`);
      if (mods.tTolPct) out.push(`${pct(mods.tTolPct)} ${tPrefix}pajzsbontás`);
      if (mods.tCritPct) out.push(`${pct(mods.tCritPct)} ${tPrefix}krit`);
      if (mods.tSplashPct) out.push(`${pct(mods.tSplashPct)} ${tPrefix}területi`);
      if (mods.tGoldPct) out.push(`${pct(mods.tGoldPct)} ${tPrefix}Arany`);
      if (mods.dmgPct) out.push(`${pct(mods.dmgPct)} erő`);
      if (mods.ratePct) out.push(`${pct(mods.ratePct)} tűzgyorsaság`);
      if (mods.rangePct) out.push(`${pct(mods.rangePct)} hatótáv`);
      if (mods.tolPct) out.push(`${pct(mods.tolPct)} pajzsbontás`);
      if (mods.critPct) out.push(`${pct(mods.critPct)} krit`);
      if (mods.goldPct) out.push(`${pct(mods.goldPct)} Arany`);
      if (mods.startGold) out.push(`+${mods.startGold}g kezdő Arany`);
      if (mods.hirnevPct) out.push(`${pct(mods.hirnevPct)} Hírnév`);
      if (mods.hirnevLossRed) out.push(`-${Math.round(mods.hirnevLossRed * 100)}% Hírnév-veszteség`);
      if (mods.costRed) out.push(`-${Math.round(mods.costRed * 100)}% torony ár`);
      if (mods.stationRangePct) out.push(`${pct(mods.stationRangePct)} állomás táv`);
      if (mods.holdBonus) out.push(`+${mods.holdBonus.toFixed(1)} mp feltartás`);
      if (mods.scanBonusPct) out.push(`${pct(mods.scanBonusPct)} szkenner bónusz`);
      if (mods.moveSpeedPct) out.push(`${pct(mods.moveSpeedPct)} mozgás`);
      if (mods.cooldownRed) out.push(`-${Math.round(mods.cooldownRed * 100)}% aktív CD`);
    }
    if (out.length === 0 && fallbackShort) out.push(fallbackShort);
    return out;
  }

  // Minden skill csomópont tömör, kizárólag számszerű statisztikái (gyors stratégiai áttekintéshez)
  getSkillNumericStats(node, rank = 0) {
    if (!node) return [];
    const r = Math.max(0, rank);
    const nextR = Math.min(node.maxRank || 1, r + 1);
    const isMax = r >= (node.maxRank || 1);

    if (node.passiveBonus) {
      return this.formatModsToStats(node.passiveBonus, node.shortName);
    }
    if (node.mods || node.tierSpec?.mods) {
      return this.formatModsToStats(node.mods || node.tierSpec.mods, node.tierSpec?.shortEffect || node.shortName);
    }

    const staticMap = {
      // 1. fül: Arzenál
      sor_t1: ['+20% Sör erő', '+20% pajzsbontás'],
      sor_t2: ['2. szint feloldás', '+15% Sör gyorsaság'],
      sor_t3: ['+20% Sör gyorsaság', '+15% hatótáv'],
      sor_t4: ['3. szint (MAX)', '+25% Sör erő'],
      sta_t1: ['Pult feloldás', '+22% szkenner táv'],
      sta_t2: ['Darts feloldás', '+1,2 mp feltartás (1 fő)'],
      sta_t3: ['Biliárd feloldás', '+1,5 mp feltartás', '+1 férőhely'],
      sta_t4: ['+20% állomás táv', '+10% sebzés feltartottakra'],
      pal_t1: ['Pálinkatapult feloldás', '+20% Pálinka erő'],
      pal_t2: ['2. szint feloldás', '+18% gyorsaság', '+20% pajzsbontás'],
      pal_t3: ['+30% erő (Melós & Boss)'],
      pal_t4: ['3. szint (MAX)', '2,2m gőzfelhő területi'],
      kok_t1: ['Koktélágyú feloldás', '+20% Koktél erő'],
      kok_t2: ['2. szint feloldás', '+25% területi sugár'],
      kok_t3: ['+20% Koktél gyorsaság', '+20% területi sebzés'],
      kok_t4: ['3. szint (MAX)', '+30% Koktél erő'],
      rum_t1: ['Rumos-ágyú feloldás', '+25% pajzsbontás'],
      rum_t2: ['2. szint feloldás', '+15% táv & gyorsaság'],
      rum_t3: ['+30% erő (Úriember & Adóbehajtó)'],
      rum_t4: ['3. szint (MAX)', '-25% lassítás'],
      // Szinergiák
      syn_okos_tuzeles: ['Auto-célzás: gyengeség / 0 pajzs'],
      syn_ugyetlen_dako: ['+50% Biliárd idő (sörös)', '+14%/mp kiszolgálás'],
      syn_kovalygo_celozgatas: ['+2,5 mp Darts idő (sörös)'],
      syn_harsany_nota: ['+1 megállított szomszéd (pálinkás)'],
      syn_fenyuzo_dicsekves: ['3,5m auto-felfedés (koktélos)'],
      syn_tengeralattjaro: ['100% azonnali pajzstörés (Rum + Sör)'],
      // Kocsma felújítások (egyszeri)
      mosdo: ['+1 3D Mosdó', 'Büdös alkesz blokk'],
      tukor: ['+1 3D Arany Tükör', '2,4 mp megállás (Dandy)'],
      hazirend: ['+1 3D Házirend & Dorong', 'Agresszív fegyelmezés'],
      kandallo: ['-15% vendég sebesség (benti)'],
      unlockVip: ['+6 építőhely', 'VIP Automata', '+ösvény'],
      barsonySzek: ['+1 3D Bársony Székek', 'Előkelő kocsma'],
      unlockCellar: ['+6 építőhely', '+Pince ösvény'],
    };
    if (staticMap[node.id]) return staticMap[node.id];

    // Többszintű (rangtól függő) csomópontok pontos számai
    if (node.id === 'padloDeszkak') {
      const c = [4, 6, 9, 11];
      return isMax ? ['11/11 építőhely'] : [`${c[r]} → ${c[nextR]} építőhely`];
    }
    if (node.id === 'csillarok') {
      return isMax ? ['+30% hatótáv'] : [`+${r * 15}% → +${nextR * 15}% hatótáv`];
    }
    if (node.id === 'asztalok') {
      return isMax
        ? ['+36% Arany/Hírnév', '+60g kezdő Arany']
        : [`+${r * 12}% → +${nextR * 12}% bevétel`, `+${r * 20}g → +${nextR * 20}g kezdő Arany`];
    }
    if (node.id === 'sontespult') {
      return isMax ? ['-40% Hírnév-veszteség'] : [`-${r * 20}% → -${nextR * 20}% Hírnév-veszteség`];
    }
    if (node.id === 'furgeLeptek') {
      return isMax ? ['+60% mozgás'] : [`+${r * 12}% → +${nextR * 12}% mozgás`];
    }
    if (node.id === 'hazigazdaAura') {
      const curR = (4.2 + r * 0.65).toFixed(1);
      const nxtR = (4.2 + nextR * 0.65).toFixed(1);
      return isMax
        ? [`${curR}m aura`, `+${15 + r * 8}% töltés`]
        : [`${curR}m → ${nxtR}m aura`, `+${15 + r * 8}% → +${15 + nextR * 8}% töltés`];
    }
    if (node.id === 'batoritoKialtas') {
      return isMax ? ['+140% állomás gyors'] : [`+${r * 35}% → +${nextR * 35}% állomás gyors`];
    }
    if (node.id === 'torzsvendeg') {
      const st = ['0', '00:00–02:00 (-45%)', '22:00–03:00 (-50%)', '20:00–04:00 (-55%)'];
      return isMax ? [st[3]] : [`${st[r]} → ${st[nextR]}`];
    }
    if (node.id === 'aranyerzek') {
      return isMax
        ? ['+50% kezdő Arany', '+35% borravaló']
        : [`+${r * 10}% → +${nextR * 10}% kezdő Arany`, `+${r * 7}% → +${nextR * 7}% borravaló`];
    }
    if (node.id === 'hirnevMagnet') {
      return isMax
        ? ['+20 kezdő Hírnév', '+40% napi Hírnév']
        : [`+${r * 4} → +${nextR * 4} kezdő Hírnév`, `+${r * 8}% → +${nextR * 8}% napi Hírnév`];
    }
    if (node.id === 'vasIdegzet') {
      return isMax ? ['-32% Hírnév-veszteség'] : [`-${r * 8}% → -${nextR * 8}% Hírnév-veszteség`];
    }
    if (node.id === 'italIsmeret') {
      return isMax ? ['+40% minden torony erő'] : [`+${r * 8}% → +${nextR * 8}% minden torony erő`];
    }
    if (node.id === 'hazAjandekaPlus') {
      if (r === 0) return ['Aktív [1] feloldás', '1× szinkron sortűz'];
      if (isMax) return ['-42% CD', '+105% sortűz erő'];
      return [`-${(r - 1) * 14}% → -${r * 14}% CD`, `+${(r - 1) * 35}% → +${r * 35}% sortűz erő`];
    }
    if (node.id === 'zaroraKolompPlus') {
      if (r === 0) return ['Aktív [2] feloldás', 'Hátralökés + bénítás'];
      if (isMax) return ['+84% hátralökés', '+3,3 mp bénítás'];
      return [
        `+${(r - 1) * 28}% → +${r * 28}% hátralökés`,
        `+${((r - 1) * 1.1).toFixed(1)} → +${(r * 1.1).toFixed(1)} mp bénítás`,
      ];
    }
    if (node.id === 'oriashordoPlus') {
      if (r === 0) return ['Aktív [3] feloldás', 'Guruló óriáshordó'];
      if (isMax) return ['+84% szélesség', '12,0 mp hab-ösvény'];
      const curF = r - 1 === 0 ? '0 mp' : `${(4.5 + (r - 1) * 2.5).toFixed(1)} mp`;
      const nxtF = `${(4.5 + r * 2.5).toFixed(1)} mp`;
      return [`+${(r - 1) * 28}% → +${r * 28}% szélesség`, `${curF} → ${nxtF} hab-ösvény`];
    }
    if (node.id === 'kocsmaUrMesterseg') {
      if (r === 0) return ['Acélgyomor (-65%) megtörése'];
      if (isMax) return ['Páncéltörés', '+30% extra erő rájuk'];
      return ['Páncéltörés', `+${(r - 1) * 15}% → +${r * 15}% extra erő`];
    }

    return [node.shortName || node.name];
  }

  // Kattintással kijelölt skill ikon kiemelése DOM-újraépítés nélkül (így a dupla kattintás mindig biztosan elsül!)
  highlightSelectedSkillNode() {
    const containers = [this.el.stCanvasNodes, this.el.stMinorStrip].filter(Boolean);
    for (const c of containers) {
      for (const el of c.querySelectorAll('[data-skill-id]')) {
        el.classList.toggle('selected', el.dataset.skillId === this.selectedSkillId);
      }
    }
  }

  highlightSelectedHandbookNode() {
    const containers = [this.el.hbNodesLeft, this.el.hbNodesRight].filter(Boolean);
    for (const c of containers) {
      for (const el of c.querySelectorAll('[data-skill-id]')) {
        el.classList.toggle('selected', el.dataset.skillId === this.selectedHandbookSkillId);
      }
    }
  }

  // Hover tooltip: a 'skillDetailsMode' beállítás szerint csak számos statisztikák VAGY szöveggel együtt
  showSkillHoverTooltip(x, y, node, rank, statList = [], statusHtml = '') {
    if (this.settings?.get('skillDetailsMode') === 'expanded' && node) {
      const chipsHtml = (statList || []).map((s) => `<span class="tt-stat-chip">${s}</span>`).join('');
      const prose = typeof node.effectText === 'function' ? node.effectText(rank) : '';
      this.showTooltip(
        x,
        y,
        node.name,
        `<div class="tt-stat-chips">${chipsHtml}</div>${prose ? `<div class="tt-detail-prose">${prose}</div>` : ''}${statusHtml ? `<div class="tt-stat-status">${statusHtml}</div>` : ''}`,
        pickUpgradeIcon(node, node.icon)
      );
      return;
    }
    this.showSkillStatsTooltip(x, y, statList, statusHtml);
  }

  // Gyors, kizárólag számos statisztikát mutató lebegő tooltip skill ikonokra húzáskor
  showSkillStatsTooltip(x, y, statList = [], statusHtml = '') {
    const chips = (statList || [])
      .map((s) => `<span class="tt-stat-chip">${s}</span>`)
      .join('');
    this.el.tooltip.classList.remove('has-art');
    this.el.tooltip.innerHTML = `
      <div class="tt-stat-only">
        <div class="tt-stat-chips">${chips}</div>
        ${statusHtml ? `<div class="tt-stat-status">${statusHtml}</div>` : ''}
      </div>
    `;
    this.el.tooltip.classList.remove('hidden');
    this.moveTooltip(x, y);
  }

  renderSkillDetail(node) {
    const rank = this.storage.getSkillRank(node.id);
    const isMax = rank >= node.maxRank;
    const cost = this.storage.getSkillCost(node.id);
    const canBuy = this.storage.canBuySkill(node.id);
    const statList = this.getSkillNumericStats(node, rank);
    const expanded = this.skillDetailsExpanded;
    const reqNodes = node.requires
      .filter((req) => this.storage.getSkillRank(req) <= 0)
      .map((req) => SKILL_TREE_NODES.find((n) => n.id === req))
      .filter(Boolean);

    const detailIconName =
      node.branch === 'turretPath' || node.isMinor
        ? pickUpgradeIcon(node, node.icon)
        : node.icon;
    let artHtml = `
      <div class="si-art-frame">
        <div class="si-art-svg">${getSvgIcon(detailIconName)}</div>
      </div>
    `;
    if (node.branch === 'synergy' && node.requires.length >= 2) {
      const r1 = SKILL_TREE_NODES.find((n) => n.id === node.requires[0]);
      const r2 = SKILL_TREE_NODES.find((n) => n.id === node.requires[1]);
      if (r1 && r2) {
        artHtml = `
          <div class="si-syn-pair">
            <div class="si-art-frame mini"><div class="si-art-svg">${getSvgIcon(r1.icon)}</div></div>
            <span class="si-syn-plus">+</span>
            <div class="si-art-frame mini"><div class="si-art-svg">${getSvgIcon(r2.icon)}</div></div>
          </div>
        `;
      }
    }

    const pipsHtml =
      node.maxRank > 1
        ? `<div class="si-rank-pips">${Array.from({ length: node.maxRank }, (_, i) => `<span class="si-pip ${i < rank ? 'filled' : i === rank && !isMax ? 'next' : ''}"></span>`).join('')} <span class="si-rank-txt">${rank} / ${node.maxRank}</span></div>`
        : `<div class="si-rank-pips"><span class="si-rank-txt">${isMax ? '✓' : '0 / 1'}</span></div>`;

    const turretUnlockReqs = node.minTurretUnlocks
      ? Object.entries(node.minTurretUnlocks).map(([tid, need]) => ({
          tid,
          need,
          have: this.storage.getTurretPathUnlockCount(tid),
          name: TOWERS[tid]?.shortName || tid,
        }))
      : [];
    const hasMissingTurretReq = turretUnlockReqs.some((r) => r.have < r.need);

    const reqChips = [
      ...reqNodes.map(
        (rn) =>
          `<span class="si-req-chip" title="${rn.name}"><span class="si-req-ico">${getSvgIcon(rn.icon)}</span>🔒</span>`
      ),
      ...turretUnlockReqs.map(
        (tr) =>
          `<span class="si-req-chip ${tr.have >= tr.need ? 'is-met' : ''}"><span class="si-req-ico">${getSvgIcon(tr.tid)}</span>${tr.have}/${tr.need} ${tr.have >= tr.need ? '✓' : '🔒'}</span>`
      ),
    ];

    const reqHtml =
      reqNodes.length > 0 || turretUnlockReqs.length > 0
        ? `
          <div class="si-req-box ${reqNodes.length > 0 || hasMissingTurretReq ? 'is-locked' : 'is-met'}">
            <div class="si-req-chips">
              ${reqChips.join('')}
            </div>
            ${
              hasMissingTurretReq
                ? `<button type="button" id="btn-si-jump-turrets" class="si-jump-turrets-btn">Torony Skillfák ➔</button>`
                : ''
            }
          </div>
        `
        : '';

    const chipsHtml = statList.map((s) => `<span class="si-stat-chip">${s}</span>`).join('');

    this.el.skillDetailBar.innerHTML = `
      <div class="si-card ${node.branch === 'synergy' ? 'is-synergy' : ''} ${isMax ? 'is-maxed' : ''}">
        <div class="si-top-meta">
          ${pipsHtml}
          <span class="si-cost-pill ${isMax ? 'maxed' : ''}">${isMax ? '✓' : `${cost} H`}</span>
        </div>

        <div class="si-artwork-stage">
          ${artHtml}
        </div>

        <div class="si-stat-chips">${chipsHtml}</div>

        <button type="button" id="btn-si-details-toggle" class="si-details-toggle-btn ${expanded ? 'is-open' : ''}">
          Részletek ${expanded ? '▴' : '▾'}
        </button>

        ${
          expanded
            ? `<div class="si-effect-box si-details-expanded">
                <div class="si-details-title">${node.name}</div>
                ${node.subtitle ? `<div class="si-subtitle">${node.subtitle}</div>` : ''}
                <div class="si-effect-text">${node.effectText(rank)}</div>
              </div>`
            : ''
        }

        ${reqHtml}

        <div class="si-footer">
          <button id="btn-buy-selected-skill" class="iron-btn hirnev-btn si-buy-btn" ${!canBuy ? 'disabled' : ''}>
            ${isMax ? 'MAX ✓' : `${cost} Hírnév`}
          </button>
          ${canBuy ? '<div class="si-dblclick-hint">Dupla klikk az ikonon</div>' : ''}
        </div>
      </div>
    `;

    const toggleBtn = document.getElementById('btn-si-details-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.sfx.playClick();
        this.skillDetailsExpanded = !this.skillDetailsExpanded;
        this.renderSkillDetail(node);
      });
    }
    const buyBtn = document.getElementById('btn-buy-selected-skill');
    if (buyBtn && canBuy) {
      buyBtn.addEventListener('click', () => this.buySkillAndRefresh(node));
    }
    const jumpTurretBtn = document.getElementById('btn-si-jump-turrets');
    if (jumpTurretBtn && node.minTurretUnlocks) {
      jumpTurretBtn.addEventListener('click', () => {
        this.sfx.playPageFlip();
        const firstMissing = Object.entries(node.minTurretUnlocks).find(
          ([tid, need]) => this.storage.getTurretPathUnlockCount(tid) < need
        );
        if (firstMissing) this.activeTurretTreeId = firstMissing[0];
        this.activeSkillTab = 'turrets';
        this.selectedSkillId = `tp_${this.activeTurretTreeId}_tm0`;
        this.renderSkillTree();
      });
    }
  }

  showTooltip(x, y, title, body, iconId = null) {
    if (iconId) {
      this.el.tooltip.classList.add('has-art');
      this.el.tooltip.innerHTML = `
        <div class="tt-art-row">
          <div class="tt-art-box">${getSvgIcon(iconId)}</div>
          <div class="tt-art-body">
            <strong>${title}</strong>
            <div class="tt-desc">${body}</div>
          </div>
        </div>
      `;
    } else {
      this.el.tooltip.classList.remove('has-art');
      this.el.tooltip.innerHTML = `<strong>${title}</strong>${body}`;
    }
    this.el.tooltip.classList.remove('hidden');
    this.moveTooltip(x, y);
  }

  moveTooltip(x, y) {
    const el = this.el.tooltip;
    const pad = 14;
    const rect = el.getBoundingClientRect();
    let left = x + pad;
    let top = y - rect.height - pad;
    if (left + rect.width > window.innerWidth - 10) {
      left = window.innerWidth - rect.width - 10;
    }
    if (top < 10) top = y + pad;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }

  hideTooltip() {
    this.el.tooltip.classList.add('hidden');
  }
}
