import { useId } from 'react'
import type { StudioDiagram } from './draft'

const tickNumber = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 6 })
const colors = ['#1555b5', '#007a61', '#af4814', '#773b9e']
const dash = ['none', '6 3', '2 3', '9 3 2 3']
const axisColor = '#1e293b'
const isZero = (value: number) => Math.abs(value) < 1e-10
const ticks = (min: number, max: number, step: number) =>
  Array.from(
    { length: Math.floor((max - min) / step + 1e-8) + 1 },
    (_, index) => min + index * step,
  )

export function StudioDiagramView({ diagram }: { diagram: StudioDiagram }) {
  const id = useId()
  const { xMin, xMax, yMin, yMax, xStep, yStep, xLabel, yLabel } = diagram
  const xRange = xMax - xMin
  const yRange = yMax - yMin
  const xAxisName = /^x(?:\s*\(([^)]+)\))?$/i.exec(xLabel.trim())
  const yAxisName = /^y(?:\s*\(([^)]+)\))?$/i.exec(yLabel.trim())
  const equalUnits =
    xAxisName &&
    yAxisName &&
    xAxisName[1] === yAxisName[1] &&
    Math.min(xRange, yRange) / Math.max(xRange, yRange) >= 0.3
  const graphWidth = 256
  const graphHeight = equalUnits ? 256 : 170
  const scale = Math.min(graphWidth / xRange, graphHeight / yRange)
  const width = equalUnits ? scale * xRange : graphWidth
  const height = equalUnits ? scale * yRange : graphHeight
  const left = 43 + (graphWidth - width) / 2
  const right = left + width
  const top = 23
  const bottom = top + height
  const px = (value: number) => left + ((value - xMin) / xRange) * width
  const py = (value: number) => bottom - ((value - yMin) / yRange) * height
  const xAxisY = py(Math.min(yMax, Math.max(0, yMin)))
  const yAxisX = px(Math.min(xMax, Math.max(0, xMin)))
  const hasOrigin = xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0
  const xTicks = ticks(xMin, xMax, xStep)
  const yTicks = ticks(yMin, yMax, yStep)
  const showXLabelsBelow = bottom - xAxisY > 13 || xAxisY === bottom
  const showLegend = diagram.series.length > 1

  return (
    <figure className="my-3">
      <svg
        className="block h-auto w-full max-w-full"
        viewBox={`0 0 328 ${bottom + 40}`}
        role="img"
        aria-labelledby={id}
      >
        <title id={id}>{diagram.caption}</title>
        <g stroke="#cbd5e1" strokeWidth="0.8">
          {yTicks.map(y => (
            <path key={y} d={`M${left} ${py(y)}H${right}`} />
          ))}
          {xTicks.map(x => (
            <path key={x} d={`M${px(x)} ${top}V${bottom}`} />
          ))}
        </g>
        <g stroke={axisColor} strokeWidth="1.25" fill="none">
          <path d={`M${left} ${xAxisY}H${right + 10}m-6 -3l6 3l-6 3`} />
          <path d={`M${yAxisX} ${bottom}V${top - 9}m-3 6l3 -6l3 6`} />
          {xTicks.map(x => (
            <path key={x} d={`M${px(x)} ${xAxisY - 2.5}v5`} />
          ))}
          {yTicks.map(y => (
            <path key={y} d={`M${yAxisX - 2.5} ${py(y)}h5`} />
          ))}
        </g>
        <g>
          {diagram.series.map(({ kind, points }, index) => (
            <g key={index} fill={colors[index]} stroke={colors[index]}>
              {kind === 'line' ? (
                <polyline
                  points={points
                    .map(({ x, y }) => `${px(x)},${py(y)}`)
                    .join(' ')}
                  strokeWidth="2"
                  strokeDasharray={dash[index]}
                  fill="none"
                />
              ) : (
                points.map(({ x, y }, pointIndex) =>
                  kind === 'scatter' ? (
                    <circle key={pointIndex} cx={px(x)} cy={py(y)} r="3" />
                  ) : (
                    <rect
                      key={pointIndex}
                      x={px(x) - 5}
                      y={Math.min(py(0), py(y))}
                      width="10"
                      height={Math.abs(py(0) - py(y))}
                    />
                  ),
                )
              )}
            </g>
          ))}
        </g>
        <g
          fill={axisColor}
          fontSize="10"
          paintOrder="stroke"
          stroke="white"
          strokeWidth="2.5"
          strokeLinejoin="round"
        >
          {xTicks.map(x =>
            !isZero(x) || !hasOrigin ? (
              <text
                key={x}
                x={px(x)}
                y={xAxisY + (showXLabelsBelow ? 14 : -6)}
                textAnchor="middle"
              >
                {tickNumber.format(x)}
              </text>
            ) : null,
          )}
          {yTicks.map(y =>
            !isZero(y) || !hasOrigin ? (
              <text key={y} x={yAxisX - 6} y={py(y) + 3} textAnchor="end">
                {tickNumber.format(y)}
              </text>
            ) : null,
          )}
          {hasOrigin && (
            <text x={yAxisX - 5} y={xAxisY + 13} textAnchor="end">
              0
            </text>
          )}
        </g>
        <g fill={axisColor} fontSize="11" fontWeight="600">
          <text x={yLabel.length <= 2 ? yAxisX + 6 : left} y="12">
            {yLabel}
          </text>
          <text
            x={xLabel.length <= 2 ? right + 13 : right}
            y={xLabel.length <= 2 ? xAxisY + 4 : bottom + 32}
            textAnchor={xLabel.length <= 2 ? 'start' : 'end'}
          >
            {xLabel}
          </text>
        </g>
      </svg>
      <figcaption className="text-xs text-slate-600">
        {diagram.caption}
        {showLegend && (
          <ul className="m-0 list-none p-0">
            {diagram.series.map(({ label }, index) => (
              <li key={index} className="m-0 inline-block pr-3">
                <svg
                  aria-hidden="true"
                  className="mr-1 inline-block h-2 w-5"
                  viewBox="0 0 20 8"
                >
                  <path
                    d="M0 4H20"
                    stroke={colors[index]}
                    strokeWidth="2"
                    strokeDasharray={dash[index]}
                  />
                </svg>
                {label}
              </li>
            ))}
          </ul>
        )}
      </figcaption>
    </figure>
  )
}
