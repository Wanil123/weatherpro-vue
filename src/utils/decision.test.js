import { describe, expect, it } from 'vitest'
import { outdoorScore } from './decision'

describe('outdoorScore', () => {
  it('likes a mild day', () => {
    const score = outdoorScore({ temperature: 20, windSpeed: 10, precipitation: 5, main: 'Clear' })
    expect(score).toBeGreaterThan(80)
  })

  it('drops when it storms', () => {
    const calm = outdoorScore({ temperature: 18, windSpeed: 8, precipitation: 10, main: 'Rain' })
    const storm = outdoorScore({ temperature: 18, windSpeed: 8, precipitation: 80, main: 'Thunderstorm' })
    expect(storm).toBeLessThan(calm)
  })

  it('returns 0 without a temperature', () => {
    expect(outdoorScore({})).toBe(0)
  })
})
