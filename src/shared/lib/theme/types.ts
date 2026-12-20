import type { CSSProperties } from 'react';

export type ColorScheme = 'light' | 'dark';

export type PaletteStyle = CSSProperties & { '--hue': string };
