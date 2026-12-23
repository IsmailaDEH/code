export const stages = [
  'Prête',
  'Transfert',
  'Fermeture',
  'Rotation',
  'Dépose',
  'Retour',
  'Verrouillée',
] as const
export type Machine = {
  phase: number
  step: number
  tick: number
  count: number
  run: boolean
  missing: boolean
  grip: boolean
  alarm: string
  belt: number
  arm: number
  log: string[]
}
export type Control =
  'start' | 'stop' | 'reset' | 'grip' | 'missing' | 'step' | 'tick' | { belt: number } | { arm: number }
export const initial: Machine = {
  phase: 0,
  run: false,
  tick: 0,
  step: 0,
  count: 0,
  missing: false,
  grip: false,
  alarm: '',
  belt: 3,
  arm: 4,
  log: [],
}
export function delay(s: Machine) {
  return [1, 10 * s.belt, 5, 5 * (s.arm - 1), 5, 5 * (s.arm - 1), 1][s.phase]
}
function change(s: Machine, phase: number, alarm = ''): Machine {
  const label = stages[phase] + (alarm ? ' · ' + alarm : '')
  return {
    ...s,
    phase,
    step: 0,
    run: phase > 0 && phase < 6 && s.run,
    alarm,
    log: [s.tick / 10 + ';' + label + ';' + s.count + ';' + s.belt + ';' + s.arm, ...s.log],
  }
}
export function machine(s: Machine, c: Control): Machine {
  if (typeof c === 'object') return s.phase === 0 ? { ...s, ...c } : s
  if (c === 'grip' || c === 'missing') return { ...s, [c]: !s[c] }
  if (c === 'stop') return s.phase === 6 ? s : change(s, 6, 'Arrêt demandé')
  if (c === 'reset') return s.phase === 6 && !s.missing && !s.grip ? change(s, 0) : s
  if (s.phase === 6) return s
  if (c === 'start') return s.phase === 0 ? change({ ...s, run: true }, 1) : { ...s, run: true }
  if (c === 'step' && s.run) return { ...s, run: false }
  if (c === 'tick' && !s.run) return s
  if (!s.phase) return change(s, 1)
  const n = { ...s, tick: s.tick + 1, step: s.step + 1 }
  if (n.step < delay(s)) return n
  if (n.phase === 1 && n.missing) return change(n, 6, 'Pièce absente au poste')
  if (n.phase === 2 && n.grip) return change(n, 6, 'Échec de la prise')
  if (n.phase === 5) return change({ ...n, count: n.count + 1 }, n.run ? 1 : 0)
  return change(n, n.phase + 1)
}
