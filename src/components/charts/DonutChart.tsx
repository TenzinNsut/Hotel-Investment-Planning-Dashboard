import { useState } from 'react';
import { CHART_PALETTE } from '../../data/constants';
import { formatCompact, formatMoney, formatNumber } from '../../lib/format';
import type { AllocationItem } from '../../types/project';

interface DonutChartProps {
  items: AllocationItem[];
  total: number;
  size?: number;
  interactive?: boolean;
  centerLabel?: string;
}

export function DonutChart({
  items,
  total,
  size = 216,
  interactive = true,
  centerLabel = 'TOTAL PROJECT COST',
}: DonutChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const strokeWidth = size * 0.13;
  const radius = (size - strokeWidth) / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const positiveSum = items.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  const effectiveTotal = positiveSum > 0 ? positiveSum : Math.max(total, 0);

  let offset = 0;
  const segments = items.map((item, index) => {
    const share = effectiveTotal > 0 ? Math.max(0, item.value) / effectiveTotal : 0;
    const length = share * circumference;
    const segment = {
      ...item,
      index,
      color: CHART_PALETTE[index % CHART_PALETTE.length],
      length,
      offset,
    };
    offset += length;
    return segment;
  });

  const hovered = hoveredIndex !== null ? segments[hoveredIndex] : null;

  return (
    <div className="chart-frame donut-frame">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="donut-svg"
        role="img"
        aria-label={`Investment allocation donut chart totalling ${formatMoney(total)}`}
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#ecebe4"
          strokeWidth={strokeWidth}
        />
        <g transform={`rotate(-90 ${center} ${center})`}>
          {effectiveTotal > 0 &&
            segments.map(
              (segment) =>
                segment.length > 0 && (
                  <circle
                    key={segment.name}
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke={segment.color}
                    strokeWidth={hoveredIndex === segment.index ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={`${segment.length} ${circumference}`}
                    strokeDashoffset={-segment.offset}
                    opacity={hoveredIndex === null || hoveredIndex === segment.index ? 1 : 0.45}
                    className={interactive ? 'chart-slice' : undefined}
                    onMouseEnter={interactive ? () => setHoveredIndex(segment.index) : undefined}
                    onMouseLeave={interactive ? () => setHoveredIndex(null) : undefined}
                  >
                    <title>
                      {`${segment.name}: ${formatMoney(segment.value)} (${formatNumber(segment.percent)}%)`}
                    </title>
                  </circle>
                )
            )}
        </g>
        <text
          x={center}
          y={center - 2}
          textAnchor="middle"
          className="donut-center-value"
        >
          {hovered ? formatCompact(hovered.value) : formatCompact(total)}
        </text>
        <text
          x={center}
          y={center + 16}
          textAnchor="middle"
          className="donut-center-label"
        >
          {hovered
            ? `${hovered.name.slice(0, 18)}${hovered.name.length > 18 ? '…' : ''} · ${formatNumber(hovered.percent)}%`
            : total > 0
              ? centerLabel
              : 'NO COST DATA YET'}
        </text>
      </svg>
    </div>
  );
}
