import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useNotificationStore } from './notifications'

describe('notifications store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('adds and removes a toast', () => {
    const store = useNotificationStore()
    const id = store.warning('Ville introuvable', 'Ville non trouvée')
    expect(store.notifications).toHaveLength(1)
    expect(store.notifications[0].type).toBe('warning')
    store.remove(id)
    expect(store.notifications).toHaveLength(0)
  })

  it('drops the oldest toast past five', () => {
    const store = useNotificationStore()
    for (let i = 0; i < 6; i += 1) store.info(`msg ${i}`)
    expect(store.notifications).toHaveLength(5)
    expect(store.notifications[0].message).toBe('msg 1')
  })

  it('clears the queue', () => {
    const store = useNotificationStore()
    store.error('connexion')
    store.clear()
    expect(store.notifications).toHaveLength(0)
  })
})
