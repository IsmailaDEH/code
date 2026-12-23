import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { models, alternative, point } from '../src/models'
import { readLesson, tools } from '../src/course'
import { programs } from '../src/workshops'
import { initial, machine, type Machine } from '../src/machine'
import katex from 'katex'
const lessons = Object.entries(models)
test('52 fichiers et 52 modèles', () => {
  assert.equal(lessons.length, 52)
  assert.equal(readdirSync('src/content').length, 52)
})
for (const [id, m] of lessons)
  test(id, () => {
    const l = readLesson(readFileSync('src/content/' + id + '.mdx', 'utf8'))
    assert.equal(l.id, id)
    assert.ok(tools[l.lab[0]])
    if (['B', 'W'].includes(l.lab[0])) assert.ok(programs[id])
    assert.equal(new Set(l.quiz.slice(1, 4)).size, 3)
    katex.renderToString(m[4], { throwOnError: true })
    const [x, y, , , , calc, ref] = m
    assert.ok(Math.abs(calc(x[5], y[5]) - ref) < 1e-6, id)
    const [a, b, v] = alternative(m)
    assert.notEqual(v, ref)
    assert.ok(a >= x[2] && a <= x[3] && b >= y[2] && b <= y[3])
    for (const axis of [x, y]) assert.ok(axis[2] <= axis[5] && axis[5] <= axis[3] && axis[4] > 0)
    for (let i = 0; i <= (x[3] - x[2]) / x[4]; i++)
      for (const j of [y[2], y[5], y[3]]) assert.ok(Number.isFinite(calc(x[2] + i * x[4], j)))
  })
test('bornes, bits, énergie et projections', () => {
  assert.equal(models.can[5](5, 10), 1023)
  assert.equal(models.protection[5](480, 500), 20)
  assert.equal(models.rc[5](0, 5), 0)
  assert.equal(models.securite[5](10, 2000), 4 * models.securite[5](5, 2000))
  assert.equal(models.diode[5](1, 2), 0)
  assert.equal(models.aop[5](4, 20), 10)
  assert.equal(models.ladder[5](1, 1), 0)
  assert.equal(models.modbus[5](0, 65535), 65535)
  assert.equal(models.ros[5](20, 100), 2)
  assert.equal(models.navigation[5](10, 10), 0)
  for (let a = -90; a <= 90; a += 5)
    for (let b = -120; b <= 120; b += 5) {
      const [x, y] = point(a, b)
      assert.ok(Math.abs(x * x + y * y - (500 + 400 * Math.cos((b * Math.PI) / 180))) < 1e-6)
    }
})
function run(s: Machine, n: number) {
  while (n--) s = machine(s, 'tick')
  return s
}
test('7 secondes, 514 pièces en une heure, pas de cycle prématuré', () => {
  const s = machine(initial, 'start')
  assert.equal(run(s, 69).count, 0)
  assert.equal(run(s, 70).count, 1)
  assert.equal(run(s, 36000).count, 514)
  for (let i = 1; i <= 5; i++) {
    const t = machine(run(s, [0, 3, 31, 37, 51, 61][i]), 'stop')
    assert.equal(t.phase, 6)
    assert.deepEqual(machine(t, 'start'), t)
    assert.equal(machine(t, 'reset').run, false)
  }
})
test('pannes verrouillées, retrait et réarmement sans départ', () => {
  for (const fault of ['grip', 'missing'] as const) {
    const err = run(machine(machine(initial, fault), 'start'), 100)
    assert.equal(err.phase, 6)
    assert.equal(err.count, 0)
    assert.deepEqual(machine(err, 'reset'), err)
    const ready = machine(machine(err, fault), 'reset')
    assert.equal(run(ready, 80).phase, 0)
    assert.equal(run(machine(ready, 'start'), 70).count, 1)
  }
})
