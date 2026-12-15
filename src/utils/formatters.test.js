import { describe, expect, it } from 'vitest'
import { formatCurrent, formatForecastList } from './formatters'

const raw = {
  place: { name: 'Montréal', country: 'Canada', countryCode: 'CA', lat: 45.5, lon: -73.57 },
  current: {
    time: '2026-12-15T12:00',
    temperature_2m: 2.4,
    apparent_temperature: -1.2,
    relative_humidity_2m: 70,
    is_day: 1,
    weather_code: 3,
    wind_speed_10m: 12,
    surface_pressure: 1012,
    visibility: 14000,
    uv_index: 1.2
  },
  daily: {
    time: ['2026-12-15', '2026-12-16'],
    weather_code: [3, 61],
    temperature_2m_max: [3, 4],
    temperature_2m_min: [-2, -1],
    precipitation_probability_max: [20, 80],
    sunrise: ['2026-12-15T07:30', '2026-12-16T07:31'],
    sunset: ['2026-12-15T16:12', '2026-12-16T16:12']
  }
}

describe('formatCurrent', () => {
  it('keeps the coordinates and the country code', () => {
    const current = formatCurrent(raw, 'fr')
    expect(current.city).toBe('Montréal')
    expect(current.countryCode).toBe('CA')
    expect(current.lat).toBe(45.5)
    expect(current.lon).toBe(-73.57)
    expect(current.temperature).toBe(2.4)
    expect(current.visibility).toBe(14)
    expect(current.description).toBe('couvert')
  })

  it('uses the english description when asked', () => {
    expect(formatCurrent(raw, 'en').description).toBe('overcast')
  })
})

describe('formatForecastList', () => {
  it('keeps five days at most', () => {
    const days = formatForecastList(raw, 'fr')
    expect(days).toHaveLength(2)
    expect(days[1].precipitation).toBe(80)
    expect(days[0].tempMax).toBe(3)
  })
})
