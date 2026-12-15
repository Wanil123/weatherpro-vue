import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useFavoritesStore } from './favorites'

describe('favorites store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('adds a city once and ignores the duplicate', () => {
    const store = useFavoritesStore()
    expect(store.add('Paris, FR')).toBe(true)
    expect(store.add('paris, fr')).toBe(false)
    expect(store.count).toBe(1)
    expect(store.isFavorite('Paris, FR')).toBe(true)
  })

  it('removes by id and toggles', () => {
    const store = useFavoritesStore()
    store.add('Lyon, FR')
    const id = store.favorites[0].id
    store.remove(id)
    expect(store.isEmpty).toBe(true)

    expect(store.toggle('Québec, CA')).toBe(true)
    expect(store.toggle('Québec, CA')).toBe(false)
    expect(store.count).toBe(0)
  })

  it('reloads what was saved', () => {
    const first = useFavoritesStore()
    first.add('Montréal, CA')

    setActivePinia(createPinia())
    const second = useFavoritesStore()
    expect(second.favorites.map(f => f.name)).toEqual(['Montréal, CA'])
  })

  it('keeps at most 10 cities', () => {
    const store = useFavoritesStore()
    for (let i = 0; i < 12; i += 1) store.add(`Ville ${i}`)
    expect(store.count).toBe(10)
    expect(store.favorites[0].name).toBe('Ville 11')
  })
})
