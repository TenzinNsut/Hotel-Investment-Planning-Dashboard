import { useState } from 'react';
import { CHART_PALETTE } from '../../data/constants';
import { formatCompact, formatMoney } from '../../lib/format';

export interface BarSeries {
  name: string;
  values: number[];
  color?: string;
}

interface BarChartProps {
  series: BarSeries[];
  labels: string[];
  height?: number;
  emptyMessage?: string;
  interactive?: boolean;
  ariaLabel?: string;
}

export function BarChart({
  series,
  labels,
  height = 220,
  emptyMessage = 'Add values to view this chart.',
  interactive = true,
  ariaLabel = 'Comparison bar chart',
}: BarChartProps) {
  const [hovered, setHovered] = useState<{
    seriesName: string;
    label: string;
    value: number;
    color: string;
  } | null>(null);

  const count = labels.length;
  if (count === 0 || series.length === 0) {
    return (
      <div className="chart-empty" style={{ minHeight: height }}>
        {emptyMessage}
      </div>
    );
  }

  const width = 520;
  const pad = { left: 16, right: 16, top: 30, bottom: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const allValues = series.flatMap((s) => s.values.map((v) => (Number.isFinite(v) ? v : 0)));
  const minVal = Math.min(0, ...allValues);
  const maxVal = Math.max(1, ...allValues);
  const range = Math.max(1, maxVal - minVal);
  const baseline = pad.top + (maxVal / range) * plotH;
  const groupW = plotW / count;
  const innerGroupW = groupW * 0.72;
  const barW = Math.max(8, innerGroupW / series.length);

  return (
    <div className="chart-frame bar-frame">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="bar-svg"
        role="img"
        aria-label={ariaLabel}
        preserveAspectRatio="xMidYMid meet"
      >
        <line
          x1={pad.left}
          y1={baseline}
          x2={width - pad.right}
          y2={baseline}
          stroke="#deddd5"
          strokeWidth={1}
        />

        {labels.map((label, groupIndex) => {
          const groupStart = pad.left + groupW * groupIndex + (groupW - innerGroupW) / 2;
          const shortLabel = label.length > 18 ? `${label.slice(0, 17)}…` : label;

          return (
            <g key={`${label}-${groupIndex}`}>
              {series.map((s, seriesIndex) => {
                const rawVal = Number(s.values[groupIndex]) || 0;
                const barHeight = (Math.abs(rawVal) / range) * plotH;
                const x = groupStart + seriesIndex * barW;
                const y = rawVal >= 0 ? baseline - barHeight : baseline;
                const color = s.color ?? CHART_PALETTE[seriesIndex % CHART_PALETTE.length];
                const labelY =
                  rawVal >= 0
                    ? Math.max(12, y - 6)
                    : Math.min(height - pad.bottom - 6, y + barHeight + 12);
                const isActive =
                  hovered?.seriesName === s.name && hovered?.label === label;

                return (
                  <g
                    key={`${s.name}-${groupIndex}`}
                    className={interactive ? 'chart-bar-group' : undefined}
                    onMouseEnter={
                      interactive
                        ? () =>
                            setHovered({
                              seriesName: s.name,
                              label,
                              value: rawVal,
                              color,
                            })
                        : undefined
                    }
                    onMouseLeave={interactive ? () => setHovered(null) : undefined}
                  >
                    <rect
                      x={x + 2}
                      y={y}
                      width={Math.max(4, barW - 4)}
                      height={Math.max(rawVal === 0 ? 1 : 2, barHeight)}
                      fill={color}
                      rx={1}
                      opacity={hovered === null || isActive ? 1 : 0.55}
                    >
                      <title>
                        {`${label} · ${s.name}: ${formatMoney(rawVal)}`}
                      </title>
                    </rect>
                    <text
                      x={x + barW / 2}
                      y={labelY}
                      textAnchor="middle"
                      className="bar-value-label"
                    >
                      {formatCompact(rawVal)}
                    </text>
                  </g>
                );
              })}

              <text
                x={pad.left + groupW * groupIndex + groupW / 2}
                y={height - 10}
                textAnchor="middle"
                className="bar-axis-label"
              >
                {shortLabel}
              </text>
            </g>
          );
        })}
      </svg>

      {interactive && hovered && (
        <div className="chart-tooltip" role="status">
          <i style={{ background: hovered.color }} />
          <span>
            {hovered.label} · {hovered.seriesName}
          </span>
          <strong>{formatMoney(hovered.value)}</strong>
        </div>
      )}
    </div>
  );
}
