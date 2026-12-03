import type { Exercise } from '@/data/types'
import { InlineMath } from 'react-katex'
import { pp } from '@/helper/pretty-print'

interface DATA {
  maulweite: number
  durchmesser: number
  hump: string
  einpresstiefe: number
}

export const exercise28002: Exercise<DATA> = {
  title: 'LFP1: Felgenbezeichnungen 2',
  source: '[LFP1]',
  useCalculator: true,
  duration: 10,
  generator(rng) {
    const _maulweite = rng.randomIntBetween(5, 9)
    const _durchmesser = rng.randomIntBetween(13, 19)
    const _hump = rng.randomItemFromArray([
      'H',
      'H2',
      'FH',
      'FH2',
      'CH',
      'EH2',
      'SL',
    ])
    const _einpresstiefe = rng.randomIntBetween(20, 60, 5)
    return {
      maulweite: _maulweite,
      durchmesser: _durchmesser,
      hump: _hump,
      einpresstiefe: _einpresstiefe,
    }
  },
  originalData: {
    maulweite: 7,
    durchmesser: 17,
    hump: 'FH2',
    einpresstiefe: 50,
  },
  points: 2,
  task({ data }) {
    const fields = data
    return (
      <>
        <p>
          Eine Tiefbettfelge hat die Felgenhornform J. Ihre Felgenmaulweite
          beträgt <InlineMath math={pp(fields.maulweite)} /> Zoll. Ihr
          Durchmesser beträgt <InlineMath math={pp(fields.durchmesser)} /> Zoll.
          Der Hump ist mit <strong>{fields.hump}</strong> gekennzeichnet. Die
          Einpresstiefe beträgt <InlineMath math={pp(fields.einpresstiefe)} />{' '}
          mm. Gib die normgerechte Felgenbezeichnung an.
        </p>
      </>
    )
  },
  solution({ data }) {
    const fields = data
    return (
      <>
        <p>
          Die Felgenmaulweite und die Felgenhornform stehen vor dem Zeichen x.
          Danach folgen Durchmesser und Hump-Kürzel. Am Ende steht die
          Einpresstiefe mit ET. Die Felgenbezeichnung lautet{' '}
          <strong>
            {pp(fields.maulweite)}J x {pp(fields.durchmesser)} {fields.hump} ET{' '}
            {pp(fields.einpresstiefe)}.
          </strong>
        </p>
      </>
    )
  },
}
