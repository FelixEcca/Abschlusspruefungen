import { roundToDigits } from '@/helper/round-to-digits'

// Each operation defines both the preview calculation and its emitted TypeScript.
const unary = (
  name: keyof Pick<
    Math,
    | 'floor'
    | 'ceil'
    | 'abs'
    | 'sqrt'
    | 'sin'
    | 'cos'
    | 'tan'
    | 'asin'
    | 'acos'
    | 'atan'
    | 'log10'
  >,
) => ({
  arity: 1,
  run: Math[name],
  emit: (a: string) => `Math.${name}(${a})`,
})
const binary = (symbol: string, run: (a: number, b: number) => number) => ({
  arity: 2,
  run,
  emit: (a: string, b: string) => `(${a}) ${symbol} (${b})`,
})
export const operations = {
  add: binary('+', (a, b) => a + b),
  sub: binary('-', (a, b) => a - b),
  mul: binary('*', (a, b) => a * b),
  div: binary('/', (a, b) => a / b),
  mod: binary('%', (a, b) => a % b),
  pow: binary('**', (a, b) => a ** b),
  min: {
    arity: 2,
    run: Math.min,
    emit: (a: string, b: string) => `Math.min(${a}, ${b})`,
  },
  max: {
    arity: 2,
    run: Math.max,
    emit: (a: string, b: string) => `Math.max(${a}, ${b})`,
  },
  round: {
    arity: 2,
    run: roundToDigits,
    emit: (a: string, b: string) => `roundToDigits(${a}, ${b})`,
  },
  floor: unary('floor'),
  ceil: unary('ceil'),
  abs: unary('abs'),
  sqrt: unary('sqrt'),
  sin: unary('sin'),
  cos: unary('cos'),
  tan: unary('tan'),
  asin: unary('asin'),
  acos: unary('acos'),
  atan: unary('atan'),
  log10: unary('log10'),
}

export const comparisons = {
  '<': (a: number, b: number) => a < b,
  '<=': (a: number, b: number) => a <= b,
  '===': (a: number, b: number) => a === b,
  '!==': (a: number, b: number) => a !== b,
  '>=': (a: number, b: number) => a >= b,
  '>': (a: number, b: number) => a > b,
}
