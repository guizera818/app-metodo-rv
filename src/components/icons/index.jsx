import React from 'react';

const baseProps = (size, color) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export function HomeIcon({ size = 22, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 8.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V8.5" />
      <path d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6" />
    </svg>
  );
}

export function ProgressIcon({ size = 22, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.2 2.3 2.3 4.7-5" />
    </svg>
  );
}

export function SettingsIcon({ size = 22, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

export function SearchIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function FlaskIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M9 3h6" />
      <path d="M10 3v5.5L5.2 17a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 8.5V3" />
      <path d="M7.5 14.5h9" />
    </svg>
  );
}

export function HandIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M18 11V6a2 2 0 0 0-4 0v4" />
      <path d="M14 10V4a2 2 0 0 0-4 0v6" />
      <path d="M10 10V6a2 2 0 0 0-4 0v8" />
      <path d="M6 12v-1a2 2 0 0 0-4 0v4a7 7 0 0 0 7 7h3a7 7 0 0 0 7-7v-4a2 2 0 0 0-4 0" />
    </svg>
  );
}

export function CalendarIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <path d="M3 10h18" />
    </svg>
  );
}

export function ShieldIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M12 3 4.5 6.5v5.5c0 4.8 3.2 8.8 7.5 10 4.3-1.2 7.5-5.2 7.5-10V6.5L12 3Z" />
      <path d="m9.5 12.2 1.8 1.8 3.4-3.6" />
    </svg>
  );
}

export function HeadphonesIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M4 13a8 8 0 0 1 16 0" />
      <rect x="3" y="13" width="4" height="7" rx="1.5" />
      <rect x="17" y="13" width="4" height="7" rx="1.5" />
    </svg>
  );
}

export function DropletIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11Z" />
    </svg>
  );
}

export function ScissorsIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M20 4 8.2 15.8" />
      <path d="M14.5 14.5 20 20" />
      <path d="M8.2 8.2 12 12" />
    </svg>
  );
}

export function ClipboardIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M9 12h6" />
      <path d="M9 16h4" />
    </svg>
  );
}

export function MessageCircleIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1.2-4.6A8.5 8.5 0 1 1 21 11.5Z" />
    </svg>
  );
}

export function LockIcon({ size = 16, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function CheckIcon({ size = 16, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 16, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function ClockIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

export function PlayIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="m7 4 13 8-13 8V4Z" />
    </svg>
  );
}

export function PauseIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M8 5v14" />
      <path d="M16 5v14" />
    </svg>
  );
}

export function RotateCcwIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function RotateCwIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

export function SkipForwardIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="m5 5 9 7-9 7V5Z" />
      <path d="M19 5v14" />
    </svg>
  );
}

export function Volume2Icon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

export function VolumeXIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="m22 9-6 6" />
      <path d="m16 9 6 6" />
    </svg>
  );
}

export function DownloadIcon({ size = 16, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M12 3v12" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function XIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="m18 6-12 12" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function MoonIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    </svg>
  );
}

export function SunIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.9 4.9 1.4 1.4" />
      <path d="m17.7 17.7 1.4 1.4" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.3 17.7-1.4 1.4" />
      <path d="m19.1 4.9-1.4 1.4" />
    </svg>
  );
}

export function TrashIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M6 6v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6" />
    </svg>
  );
}

export function LogOutIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

export function WifiOffIcon({ size = 16, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="m2 2 20 20" />
      <path d="M8.5 16.5a5 5 0 0 1 7 0" />
      <path d="M5 13a10 10 0 0 1 5.2-2.6" />
      <path d="M15.7 10.6A10 10 0 0 1 19 13" />
      <path d="M12 20h.01" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function GridIcon({ size = 18, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

export function Rewind15Icon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <text
        x="12"
        y="14.5"
        textAnchor="middle"
        fill={color}
        stroke="none"
        fontSize="7.5"
        fontWeight="600"
        fontFamily="Inter, sans-serif"
      >
        15
      </text>
    </svg>
  );
}

export function Forward15Icon({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <text
        x="12"
        y="14.5"
        textAnchor="middle"
        fill={color}
        stroke="none"
        fontSize="7.5"
        fontWeight="600"
        fontFamily="Inter, sans-serif"
      >
        15
      </text>
    </svg>
  );
}

export function CameraIcon({ size = 24, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

export function UnlockIcon({ size = 16, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
    </svg>
  );
}

export function PlusIcon({ size = 16, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function MinusIcon({ size = 16, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function ArrowsHorizontalIcon({ size = 16, color = 'currentColor', className = '' }) {
  return (
    <svg {...baseProps(size, color)} className={className}>
      <path d="m9 7-5 5 5 5" />
      <path d="m15 7 5 5-5 5" />
    </svg>
  );
}


