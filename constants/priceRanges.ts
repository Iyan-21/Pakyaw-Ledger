export type PriceRangeItem = {
  id: string;
  trade: 'Plumber' | 'Electrician' | 'Aircon cleaner' | 'Carpenter' | 'Painter' | 'Mason';
  taskCeb: string;
  taskEn: string;
  unitLabel: string;
  lowPerUnit: number;
  typicalPerUnit: number;
  highPerUnit: number;
};

export const FAIR_PRICE_RANGES: PriceRangeItem[] = [
  {
    id: 'faucet-leak',
    trade: 'Plumber',
    taskCeb: 'Ilis o ayo sa gripo / tubo',
    taskEn: 'Replace or fix leaking faucet / pipe',
    unitLabel: 'fixtures',
    lowPerUnit: 350,
    typicalPerUnit: 550,
    highPerUnit: 850,
  },
  {
    id: 'drain-clog',
    trade: 'Plumber',
    taskCeb: 'Limpyo sa barado nga lababo / CR',
    taskEn: 'Clear clogged sink or bathroom drain',
    unitLabel: 'drains',
    lowPerUnit: 500,
    typicalPerUnit: 800,
    highPerUnit: 1300,
  },
  {
    id: 'outlet-switch',
    trade: 'Electrician',
    taskCeb: 'Ilis sa outlet o switch',
    taskEn: 'Replace wall outlet or light switch',
    unitLabel: 'points',
    lowPerUnit: 250,
    typicalPerUnit: 450,
    highPerUnit: 750,
  },
  {
    id: 'breaker-rewire',
    trade: 'Electrician',
    taskCeb: 'Check o ilis sa circuit breaker',
    taskEn: 'Inspect or replace circuit breaker',
    unitLabel: 'circuits',
    lowPerUnit: 700,
    typicalPerUnit: 1100,
    highPerUnit: 1800,
  },
  {
    id: 'aircon-window',
    trade: 'Aircon cleaner',
    taskCeb: 'General cleaning (Window type)',
    taskEn: 'Window-type aircon deep cleaning',
    unitLabel: 'units',
    lowPerUnit: 500,
    typicalPerUnit: 750,
    highPerUnit: 1100,
  },
  {
    id: 'aircon-split',
    trade: 'Aircon cleaner',
    taskCeb: 'General cleaning (Split type)',
    taskEn: 'Split-type aircon deep cleaning',
    unitLabel: 'units',
    lowPerUnit: 850,
    typicalPerUnit: 1200,
    highPerUnit: 1700,
  },
  {
    id: 'door-hinge',
    trade: 'Carpenter',
    taskCeb: 'Ayo sa pultahan / bisagra / lock',
    taskEn: 'Door alignment, hinge, or lock install',
    unitLabel: 'doors',
    lowPerUnit: 450,
    typicalPerUnit: 750,
    highPerUnit: 1200,
  },
  {
    id: 'roof-patch',
    trade: 'Carpenter',
    taskCeb: 'Tapak sa tulo sa atop / kisame',
    taskEn: 'Minor roof or ceiling repair',
    unitLabel: 'sections',
    lowPerUnit: 800,
    typicalPerUnit: 1350,
    highPerUnit: 2200,
  },
  {
    id: 'wall-paint',
    trade: 'Painter',
    taskCeb: 'Pinta sa kwarto / bungbong (labor)',
    taskEn: 'Interior room / wall repainting (labor)',
    unitLabel: 'rooms',
    lowPerUnit: 1200,
    typicalPerUnit: 1800,
    highPerUnit: 2800,
  },
  {
    id: 'tile-patch',
    trade: 'Mason',
    taskCeb: 'Ayo o ilis sa buak nga tiles / semento',
    taskEn: 'Patch cracked concrete or replace floor tiles',
    unitLabel: 'sq.m.',
    lowPerUnit: 450,
    typicalPerUnit: 700,
    highPerUnit: 1100,
  },
];

export type QuoteVerdict = 'too_low' | 'fair' | 'too_high';

export function evaluateQuote(lowTotal: number, highTotal: number, quoted: number): QuoteVerdict {
  if (quoted < lowTotal) return 'too_low';
  if (quoted > highTotal) return 'too_high';
  return 'fair';
}
