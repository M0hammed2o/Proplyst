import { isAxiomaW1 } from '@/lib/smartUtility/catalog';

// Drawn illustrations of the metering hardware, with the latest stored reading on the display. They are
// original line art (no manufacturer photograph or logo), so they work in both themes and at any size.

/** Register text as the W1 shows it: whole cubic metres (= kL) plus three decimals. */
export function lcdWater(kilolitres: number | null): { whole: string; decimals: string } {
  if (kilolitres === null) return { whole: '------', decimals: '---' };
  const litres = Math.max(0, Math.round(kilolitres * 1000));
  return {
    whole: String(Math.floor(litres / 1000)).padStart(6, '0'),
    decimals: String(litres % 1000).padStart(3, '0'),
  };
}

function WaterMeter({
  reading,
  leak,
  online,
}: {
  reading: number | null;
  leak: boolean;
  online: boolean;
}) {
  const { whole, decimals } = lcdWater(reading);
  return (
    <>
      {/* pipe body */}
      <rect x="4" y="66" width="152" height="24" rx="4" fill="#23272F" />
      <rect x="4" y="62" width="20" height="32" rx="3" fill="#343A45" />
      <rect x="136" y="62" width="20" height="32" rx="3" fill="#343A45" />
      {[8, 13, 18, 140, 145, 150].map((x) => (
        <line key={x} x1={x} y1="63" x2={x} y2="93" stroke="#1A1D23" strokeWidth="1.5" />
      ))}
      <path d="M112 78h14m-5-4 5 4-5 4" stroke="#C9CED6" strokeWidth="1.8" fill="none" />
      {/* head */}
      <circle cx="80" cy="62" r="50" fill="#D9A200" />
      <circle cx="80" cy="60" r="49" fill="#FBBF14" />
      <circle cx="80" cy="60" r="44" fill="none" stroke="#D9A200" strokeWidth="1" />
      <text x="80" y="31" textAnchor="middle" fontSize="8" fontWeight="700" fill="#2A3B50">
        QALCOSONIC W1
      </text>
      {/* display */}
      <rect x="41" y="38" width="78" height="36" rx="3" fill="#2A3B50" />
      <rect x="43.5" y="40.5" width="73" height="31" rx="1.5" fill="#CBD6C4" />
      <text
        x="47"
        y="56"
        fontSize="13"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
        fill="#17202B"
      >
        {whole}
        <tspan fontSize="9">.{decimals}</tspan>
      </text>
      <text x="113.5" y="67.5" textAnchor="end" fontSize="6.5" fontWeight="700" fill="#17202B">
        m³
      </text>
      {/* display symbols: radio, leakage */}
      <g stroke="#17202B" strokeWidth="1.1" fill="none" opacity={online ? 1 : 0.2}>
        <path d="M50 67.5v-3M47.5 66a3.5 3.5 0 0 1 0-4.5M52.5 66a3.5 3.5 0 0 0 0-4.5" />
      </g>
      <path
        d="M63 61c1.8 2.3 2.7 3.5 2.7 4.7a2.7 2.7 0 0 1-5.4 0c0-1.2.9-2.4 2.7-4.7z"
        fill={leak ? '#B42318' : '#17202B'}
        opacity={leak ? 1 : 0.2}
      />
      <text x="80" y="87" textAnchor="middle" fontSize="6" fill="#2A3B50">
        Ultrasonic · IP68 · LoRaWAN
      </text>
    </>
  );
}

function EnergyMeter({ reading, online }: { reading: number | null; online: boolean }) {
  return (
    <>
      <rect x="44" y="6" width="72" height="100" rx="5" fill="#C9CED6" />
      <rect x="44" y="4" width="72" height="99" rx="5" fill="#EEF0F3" stroke="#C2C8D1" />
      {[54, 68, 82, 96].map((x) => (
        <g key={x}>
          <circle cx={x + 5} cy="13" r="4" fill="#AEB5BF" />
          <circle cx={x + 5} cy="94" r="4" fill="#AEB5BF" />
        </g>
      ))}
      <rect x="51" y="26" width="58" height="28" rx="3" fill="#23303F" />
      <rect x="53.5" y="28.5" width="53" height="23" rx="1.5" fill="#BFD3E6" />
      <text
        x="104"
        y="42"
        textAnchor="end"
        fontSize="11"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
        fill="#17202B"
      >
        {reading === null ? '-----' : reading.toFixed(1).padStart(7, '0')}
      </text>
      <text x="104" y="49.5" textAnchor="end" fontSize="5.5" fontWeight="700" fill="#17202B">
        kWh
      </text>
      <circle cx="58" cy="66" r="3" fill={online ? '#169860' : '#AEB5BF'} />
      <text x="65" y="68.5" fontSize="6.5" fill="#4A5260">
        Energy meter
      </text>
      <rect x="55" y="75" width="50" height="7" rx="1.5" fill="#D9DDE3" />
    </>
  );
}

export function MeterVisual({
  meter,
  leak = false,
  className = '',
}: {
  meter: {
    utilityType: 'water' | 'electricity';
    manufacturer: string | null;
    model: string | null;
    lastReading: number | null;
    healthStatus: string;
  };
  leak?: boolean;
  className?: string;
}) {
  const online = meter.healthStatus === 'online';
  if (meter.utilityType === 'water' && !isAxiomaW1(meter)) return null;
  return (
    <svg viewBox="0 0 160 114" className={className} aria-hidden="true">
      {meter.utilityType === 'water' ? (
        <WaterMeter reading={meter.lastReading} leak={leak} online={online} />
      ) : (
        <EnergyMeter reading={meter.lastReading} online={online} />
      )}
    </svg>
  );
}
