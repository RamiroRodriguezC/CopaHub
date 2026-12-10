import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/localDb.js'

export function useSports() {
  return useLiveQuery(() => db.sportsConfig.toArray(), [], [])
}

export function useSport(id) {
  return useLiveQuery(() => (id ? db.sportsConfig.get(id) : null), [id], null)
}

export function useSportByName(name) {
  return useLiveQuery(() => (
    name ? db.sportsConfig.where('name').equals(name).first() : null
  ), [name], null)
}
