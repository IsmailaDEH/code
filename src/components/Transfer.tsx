import { useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { lessons } from '../data'
import { titles } from '../course'
type Snapshot = { done: string[]; saved: string[]; scores: Record<string, number>; last: string }
export function Transfer({ data, restore }: { data: Snapshot; restore: (s: Snapshot) => void }) {
  const [status, set] = useState('')
  function send() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ format: 'flux-1', ...data })], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.download = 'flux-progression.json'
    link.href = url
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 20000)
  }
  async function load(file?: File) {
    if (!file) return
    try {
      if (file.size > 50000) throw Error()
      const imported = JSON.parse(await file.text())
      if (imported.format !== 'flux-1' || typeof imported.scores !== 'object') throw Error()
      const valid = (id: unknown) => lessons.some((l) => l.id === id)
      function union(left: string[], right: unknown) {
        if (!Array.isArray(right) || !right.every(valid)) throw Error()
        return Array.from(new Set([...left, ...right]))
      }
      const scores = { ...data.scores }
      for (const [key, value] of Object.entries(imported.scores)) {
        if (
          !titles.some((_, k) => String(k) === key) ||
          typeof value !== 'number' ||
          !Number.isInteger(value) ||
          value < 0 ||
          value > 100
        )
          throw Error()
        scores[key] = Math.max(scores[key] || 0, value)
      }
      restore({
        scores,
        last: valid(imported.last) ? imported.last : data.last,
        done: union(data.done, imported.done),
        saved: union(data.saved, imported.saved),
      })
      set('Import réussi. Les résultats des deux appareils ont été réunis.')
    } catch {
      set('Lecture impossible. Choisis un fichier flux-progression.json exporté depuis Flux.')
    }
  }
  return (
    <div className="box">
      <h2>Passer du Mac à l’iPhone</h2>
      <p>
        Exporte tes résultats, transfère le fichier par AirDrop ou Fichiers et importe-le sur le
        deuxième appareil. Flux réunit tes leçons et favoris et garde les meilleurs scores.
      </p>
      <div className="actions">
        <button className="btn subtle" onClick={send}>
          <Download size={18} />
          Exporter
        </button>
        <label className="btn subtle file">
          <Upload size={18} />
          Importer
          <input
            className="sr-only"
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              load(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </label>
      </div>
      <p role="status">{status}</p>
    </div>
  )
}
