import type { SchematicKind } from '../data/portfolioData';

interface TechnicalSchematicProps {
  kind: SchematicKind;
  accent?: 'electric' | 'industrial';
  label?: string;
  statusLabel?: string;
  slotPath?: string;
  compact?: boolean;
}

export function TechnicalSchematic({
  kind,
  accent = 'electric',
  label,
  statusLabel = 'IMAGE PLACEHOLDER',
  slotPath,
  compact = false,
}: TechnicalSchematicProps) {
  const strokePrimary = accent === 'electric' ? '#398BFF' : '#F28B32';
  const strokeSecondary = accent === 'electric' ? '#F28B32' : '#398BFF';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#131922] blueprint-grid-fine select-none">
      {/* Corner drafting registration ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-[#C4CBD3]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r border-[#C4CBD3]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#C4CBD3]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#C4CBD3]/40"
      />

      {/* Top Placeholder Identification Bar */}
      <div className="pointer-events-none absolute top-3 left-6 right-6 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
        <span className="text-[#F28B32]">{statusLabel}</span>
        {!compact && slotPath && (
          <span className="hidden sm:inline truncate text-[#C4CBD3]/55">
            {slotPath}
          </span>
        )}
      </div>

      <div className="flex h-full w-full items-center justify-center p-6 pt-8 pb-8">
        {kind === 'web' && (
          <svg
            viewBox="0 0 360 220"
            className={`w-full ${compact ? 'max-h-40' : 'max-h-56'} text-[#C4CBD3]`}
            fill="none"
            aria-hidden="true"
          >
            {/* Outer browser wireframe */}
            <rect x="24" y="20" width="312" height="180" stroke="#C4CBD3" strokeOpacity="0.35" strokeWidth="1.2" />
            <line x1="24" y1="46" x2="336" y2="46" stroke="#C4CBD3" strokeOpacity="0.25" strokeWidth="1" />
            <rect x="38" y="29" width="44" height="8" stroke={strokePrimary} strokeWidth="1.2" />
            <line x1="220" y1="33" x2="296" y2="33" stroke="#C4CBD3" strokeOpacity="0.3" strokeWidth="1" />
            {/* Responsive asymmetric grid */}
            <rect x="40" y="62" width="164" height="72" stroke={strokePrimary} strokeWidth="1.4" />
            <line x1="40" y1="62" x2="204" y2="134" stroke={strokePrimary} strokeOpacity="0.25" strokeWidth="1" strokeDasharray="4 4" />
            <rect x="218" y="62" width="102" height="32" stroke="#C4CBD3" strokeOpacity="0.4" strokeWidth="1" />
            <rect x="218" y="102" width="102" height="32" stroke={strokeSecondary} strokeOpacity="0.6" strokeWidth="1" />
            {/* Lower modular grid */}
            <rect x="40" y="148" width="84" height="36" stroke="#C4CBD3" strokeOpacity="0.3" strokeWidth="1" />
            <rect x="136" y="148" width="84" height="36" stroke="#C4CBD3" strokeOpacity="0.3" strokeWidth="1" />
            <rect x="232" y="148" width="88" height="36" stroke={strokePrimary} strokeOpacity="0.55" strokeWidth="1" />
            {/* Measurement callout */}
            <line x1="24" y1="210" x2="336" y2="210" stroke="#C4CBD3" strokeOpacity="0.2" strokeWidth="0.8" />
            <text x="180" y="207" textAnchor="middle" fill="#C4CBD3" fillOpacity="0.55" fontSize="8" fontFamily="IBM Plex Mono, monospace">
              12-COL RESPONSIVE GRID · VIEWPORT ARCHITECTURE
            </text>
          </svg>
        )}

        {kind === 'ai' && (
          <svg
            viewBox="0 0 360 220"
            className={`w-full ${compact ? 'max-h-40' : 'max-h-56'}`}
            fill="none"
            aria-hidden="true"
          >
            {/* Workflow connection paths */}
            <path d="M76 110 H136" stroke={strokePrimary} strokeWidth="1.5" />
            <path d="M196 110 C222 110 218 64 248 64" stroke="#C4CBD3" strokeOpacity="0.5" strokeWidth="1.2" />
            <path d="M196 110 C222 110 218 156 248 156" stroke={strokeSecondary} strokeOpacity="0.7" strokeWidth="1.2" />
            {/* Input trigger node */}
            <rect x="24" y="88" width="52" height="44" stroke="#C4CBD3" strokeOpacity="0.45" strokeWidth="1.2" fill="#101216" />
            <text x="50" y="108" textAnchor="middle" fill="#F2F0EB" fontSize="8" fontFamily="IBM Plex Mono, monospace">TRIGGER</text>
            <text x="50" y="120" textAnchor="middle" fill={strokePrimary} fontSize="7" fontFamily="IBM Plex Mono, monospace">WEBHOOK</text>
            {/* Central AI / n8n routing node */}
            <rect x="136" y="78" width="60" height="64" stroke={strokePrimary} strokeWidth="1.6" fill="#172331" />
            <circle cx="166" cy="102" r="10" stroke={strokePrimary} strokeWidth="1.2" />
            <path d="M161 102 H171 M166 97 V107" stroke="#F2F0EB" strokeWidth="1.1" />
            <text x="166" y="129" textAnchor="middle" fill="#C4CBD3" fontSize="7.5" fontFamily="IBM Plex Mono, monospace">LOGIC / N8N</text>
            {/* Output branch A */}
            <rect x="248" y="42" width="86" height="44" stroke="#C4CBD3" strokeOpacity="0.4" strokeWidth="1.2" fill="#101216" />
            <text x="291" y="62" textAnchor="middle" fill="#F2F0EB" fontSize="8" fontFamily="IBM Plex Mono, monospace">DISPATCH</text>
            <text x="291" y="74" textAnchor="middle" fill="#C4CBD3" fontSize="7" fontFamily="IBM Plex Mono, monospace">API / DATA</text>
            {/* Output branch B */}
            <rect x="248" y="134" width="86" height="44" stroke={strokeSecondary} strokeOpacity="0.75" strokeWidth="1.2" fill="#101216" />
            <text x="291" y="154" textAnchor="middle" fill="#F2F0EB" fontSize="8" fontFamily="IBM Plex Mono, monospace">RESPONSE</text>
            <text x="291" y="166" textAnchor="middle" fill={strokeSecondary} fontSize="7" fontFamily="IBM Plex Mono, monospace">AUTOMATED</text>
          </svg>
        )}

        {kind === 'bim' && (
          <svg
            viewBox="0 0 360 220"
            className={`w-full ${compact ? 'max-h-40' : 'max-h-56'}`}
            fill="none"
            aria-hidden="true"
          >
            {/* Isometric architectural structural slab & elevation */}
            <polygon points="180,32 308,86 180,140 52,86" stroke={strokePrimary} strokeWidth="1.5" fill="#172331" fillOpacity="0.55" />
            <polygon points="180,72 308,126 180,180 52,126" stroke="#C4CBD3" strokeOpacity="0.4" strokeWidth="1.2" />
            {/* Vertical structural columns */}
            <line x1="180" y1="32" x2="180" y2="72" stroke="#C4CBD3" strokeOpacity="0.55" strokeWidth="1" />
            <line x1="308" y1="86" x2="308" y2="126" stroke="#C4CBD3" strokeOpacity="0.55" strokeWidth="1" />
            <line x1="52" y1="86" x2="52" y2="126" stroke="#C4CBD3" strokeOpacity="0.55" strokeWidth="1" />
            <line x1="180" y1="140" x2="180" y2="180" stroke={strokePrimary} strokeWidth="1.4" />
            {/* Interior grid partitions */}
            <line x1="116" y1="59" x2="244" y2="113" stroke={strokeSecondary} strokeOpacity="0.65" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="244" y1="59" x2="116" y2="113" stroke="#C4CBD3" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 3" />
            <text x="180" y="205" textAnchor="middle" fill="#C4CBD3" fillOpacity="0.6" fontSize="8" fontFamily="IBM Plex Mono, monospace">
              REVIT · BIM SPATIAL COORDINATION · LEVEL 01-02
            </text>
          </svg>
        )}

        {kind === 'cad' && (
          <svg
            viewBox="0 0 360 220"
            className={`w-full ${compact ? 'max-h-40' : 'max-h-56'}`}
            fill="none"
            aria-hidden="true"
          >
            {/* Mechanical centerlines */}
            <line x1="40" y1="106" x2="320" y2="106" stroke="#C4CBD3" strokeOpacity="0.25" strokeWidth="0.9" strokeDasharray="10 4 2 4" />
            <line x1="130" y1="24" x2="130" y2="188" stroke="#C4CBD3" strokeOpacity="0.25" strokeWidth="0.9" strokeDasharray="10 4 2 4" />
            {/* Front orthographic flange */}
            <circle cx="130" cy="106" r="58" stroke={strokePrimary} strokeWidth="1.5" />
            <circle cx="130" cy="106" r="40" stroke="#C4CBD3" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="130" cy="106" r="20" stroke="#F2F0EB" strokeOpacity="0.7" strokeWidth="1.2" />
            {/* Bolt holes */}
            <circle cx="130" cy="66" r="4.5" stroke={strokePrimary} strokeWidth="1.2" />
            <circle cx="130" cy="146" r="4.5" stroke={strokePrimary} strokeWidth="1.2" />
            <circle cx="90" cy="106" r="4.5" stroke={strokePrimary} strokeWidth="1.2" />
            <circle cx="170" cy="106" r="4.5" stroke={strokePrimary} strokeWidth="1.2" />
            {/* Cross-section side view */}
            <rect x="234" y="48" width="22" height="116" stroke="#C4CBD3" strokeOpacity="0.65" strokeWidth="1.3" />
            <rect x="256" y="76" width="38" height="60" stroke={strokeSecondary} strokeWidth="1.3" />
            <line x1="234" y1="86" x2="294" y2="86" stroke="#C4CBD3" strokeOpacity="0.35" strokeDasharray="3 3" />
            <line x1="234" y1="126" x2="294" y2="126" stroke="#C4CBD3" strokeOpacity="0.35" strokeDasharray="3 3" />
            <text x="180" y="205" textAnchor="middle" fill="#C4CBD3" fillOpacity="0.6" fontSize="8" fontFamily="IBM Plex Mono, monospace">
              AUTOCAD · ORTHOGRAPHIC SECTION · TOL ±0.05MM
            </text>
          </svg>
        )}

        {kind === 'cnc' && (
          <svg
            viewBox="0 0 360 220"
            className={`w-full ${compact ? 'max-h-40' : 'max-h-56'}`}
            fill="none"
            aria-hidden="true"
          >
            {/* Stock plate boundary */}
            <rect x="48" y="34" width="264" height="144" stroke="#C4CBD3" strokeOpacity="0.35" strokeWidth="1.2" />
            {/* Concentric toolpath contours */}
            <rect x="74" y="54" width="212" height="104" rx="14" stroke={strokePrimary} strokeWidth="1.4" />
            <rect x="92" y="70" width="176" height="72" rx="8" stroke={strokePrimary} strokeOpacity="0.5" strokeWidth="1" strokeDasharray="5 3" />
            {/* Precision engraving geometry */}
            <polygon points="180,78 214,106 180,134 146,106" stroke={strokeSecondary} strokeWidth="1.5" />
            <circle cx="180" cy="106" r="10" stroke="#F2F0EB" strokeWidth="1.2" />
            {/* Axis indicators */}
            <line x1="36" y1="178" x2="72" y2="178" stroke={strokeSecondary} strokeWidth="1.4" />
            <line x1="48" y1="190" x2="48" y2="154" stroke={strokePrimary} strokeWidth="1.4" />
            <text x="180" y="205" textAnchor="middle" fill="#C4CBD3" fillOpacity="0.6" fontSize="8" fontFamily="IBM Plex Mono, monospace">
              CNC TOOLPATH · VECTOR ENGRAVING CONTOUR
            </text>
          </svg>
        )}
      </div>

      {label && (
        <div className="pointer-events-none absolute bottom-3 left-5 right-5 flex items-center justify-between text-[11px] font-mono text-[#C4CBD3]/70">
          <span className="truncate">{label}</span>
          <span className="shrink-0 uppercase tracking-wider text-[#C4CBD3]/50">Schematic</span>
        </div>
      )}
    </div>
  );
}
