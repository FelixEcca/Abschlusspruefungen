import type { ReactNode } from 'react'

export function ValueTable({
  headers,
  rows,
}: {
  headers: ReactNode[]
  rows: ReactNode[][]
}) {
  return (
    <div className="max-w-full overflow-x-auto">
      <table>
        <thead>
          <tr>
            {headers.map((header, i) => (
              <th key={i} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
