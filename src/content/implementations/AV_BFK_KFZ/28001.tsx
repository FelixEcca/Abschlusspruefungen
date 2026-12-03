import type { Exercise } from '@/data/types'
import { BlockMath } from 'react-katex'
import { ValueTable } from '@/components/exercise-view/ValueTable'
import { pp } from '@/helper/pretty-print'

interface DATA {
  maulweite_zoll: number
  durchmesser_zoll: number
  einpresstiefe_mm: number
  hump_code: string
  hump_bedeutung: string
}

function berechne(data: DATA) {
  const _maulweite_mm = data.maulweite_zoll * 25.4
  const _durchmesser_mm = data.durchmesser_zoll * 25.4
  return {
    ...data,
    maulweite_mm: _maulweite_mm,
    durchmesser_mm: _durchmesser_mm,
  }
}

export const exercise28001: Exercise<DATA> = {
  title: 'LFP1: Felgenbezeichnung entschlüsseln',
  source: '[Rechengrundlagen]',
  useCalculator: true,
  duration: 12,
  generator(rng) {
    const gruppe1 = rng.randomItemFromArray([
      { maulweite_zoll: 5, durchmesser_zoll: 13 },
      { maulweite_zoll: 5, durchmesser_zoll: 14 },
      { maulweite_zoll: 6, durchmesser_zoll: 14 },
      { maulweite_zoll: 6, durchmesser_zoll: 15 },
      { maulweite_zoll: 7, durchmesser_zoll: 15 },
      { maulweite_zoll: 7, durchmesser_zoll: 16 },
      { maulweite_zoll: 8, durchmesser_zoll: 16 },
      { maulweite_zoll: 8, durchmesser_zoll: 17 },
      { maulweite_zoll: 9, durchmesser_zoll: 17 },
      { maulweite_zoll: 9, durchmesser_zoll: 18 },
    ])
    const _einpresstiefe_mm = rng.randomIntBetween(20, 55, 5)
    const gruppe3 = rng.randomItemFromArray([
      { hump_code: 'H', hump_bedeutung: 'einfacher Hump' },
      { hump_code: 'H2', hump_bedeutung: 'doppelter Hump' },
      { hump_code: 'FH', hump_bedeutung: 'flacher Hump' },
      { hump_code: 'FH2', hump_bedeutung: 'doppelter flacher Hump' },
      {
        hump_code: 'CH',
        hump_bedeutung: 'Kombination aus H innen und FH außen',
      },
      {
        hump_code: 'EH2',
        hump_bedeutung:
          'erhöhter Hump; verhindert bei Luftverlust das Abrutschen des Reifenwulstes ins Tiefbett',
      },
      { hump_code: 'SL', hump_bedeutung: 'breiter Wulstsitz ohne Hump' },
    ])
    return { ...gruppe1, einpresstiefe_mm: _einpresstiefe_mm, ...gruppe3 }
  },
  originalData: {
    maulweite_zoll: 8,
    durchmesser_zoll: 14,
    einpresstiefe_mm: 45,
    hump_code: 'FH',
    hump_bedeutung: 'flacher Hump',
  },
  constraint({ data }) {
    const fields = berechne(data)
    return (
      Number.isFinite(fields.maulweite_mm) &&
      Number.isFinite(fields.durchmesser_mm)
    )
  },
  points: 6,
  task({ data }) {
    const fields = berechne(data)
    return (
      <>
        <p>
          Entschlüsseln Sie die Felgenbezeichnung{' '}
          <strong>
            {pp(fields.maulweite_zoll)} J x {pp(fields.durchmesser_zoll)}{' '}
            {fields.hump_code} ET {pp(fields.einpresstiefe_mm)}.
          </strong>
        </p>
        <p>
          Schreiben Sie zu jedem Zeichen die Bedeutung. Geben Sie Maße in der
          Originaleinheit und zusätzlich in Millimetern an, wenn das möglich
          ist. Nutzen Sie Ihr Tabellenbuch. Tragen Sie Ihre Antworten in die
          Tabelle ein.
        </p>
        <ValueTable
          headers={['Zeichen', 'Bedeutung und Maßangabe']}
          rows={[
            [pp(fields.maulweite_zoll), ''],
            ['J', ''],
            ['x', ''],
            [pp(fields.durchmesser_zoll), ''],
            [fields.hump_code, ''],
            ['ET ' + pp(fields.einpresstiefe_mm), ''],
          ]}
        />
      </>
    )
  },
  solution({ data }) {
    const fields = berechne(data)
    return (
      <>
        <div className="max-w-full overflow-x-auto">
          <BlockMath
            math={
              pp(fields.maulweite_zoll) +
              '\\,\\mathrm{Zoll}\\cdot 25{,}4\\,\\frac{\\mathrm{mm}}{\\mathrm{Zoll}}=' +
              pp(fields.maulweite_mm) +
              '\\,\\mathrm{mm}'
            }
          />
        </div>
        <div className="max-w-full overflow-x-auto">
          <BlockMath
            math={
              pp(fields.durchmesser_zoll) +
              '\\,\\mathrm{Zoll}\\cdot 25{,}4\\,\\frac{\\mathrm{mm}}{\\mathrm{Zoll}}=' +
              pp(fields.durchmesser_mm) +
              '\\,\\mathrm{mm}'
            }
          />
        </div>
        <ValueTable
          headers={['Zeichen', 'Bedeutung und Maßangabe']}
          rows={[
            [
              pp(fields.maulweite_zoll),
              'Felgenmaulweite: ' +
                pp(fields.maulweite_zoll) +
                ' Zoll = ' +
                pp(fields.maulweite_mm) +
                ' mm',
            ],
            ['J', 'Kennbuchstabe für die Felgenhornform'],
            ['x', 'Tiefbettfelge'],
            [
              pp(fields.durchmesser_zoll),
              'Felgendurchmesser: ' +
                pp(fields.durchmesser_zoll) +
                ' Zoll = ' +
                pp(fields.durchmesser_mm) +
                ' mm',
            ],
            [fields.hump_code, fields.hump_bedeutung],
            [
              'ET ' + pp(fields.einpresstiefe_mm),
              'Einpresstiefe: ' + pp(fields.einpresstiefe_mm) + ' mm',
            ],
          ]}
        />
      </>
    )
  },
}
