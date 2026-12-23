import { models } from './models'
import { readLesson } from './course'
const source = import.meta.glob<string>('./content/*.mdx', {
  eager: true,
  query: '?raw',
  import: 'default',
})
export const lessons = Object.keys(models).map((id) => readLesson(source['./content/' + id + '.mdx']))
export const group = (i: number) => lessons.filter((l) => l.module === i)
export const byId = (id: string) => lessons.find((l) => l.id === id) ?? lessons[0]
