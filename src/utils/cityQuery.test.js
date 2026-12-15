import { describe, expect, it } from 'vitest'
import { parseCityQuery, pickPlace } from './cityQuery'

const paris = [
  { name: 'Paris', country: 'United States', country_code: 'US', latitude: 33.6, longitude: -95.5 },
  { name: 'Paris', country: 'France', country_code: 'FR', latitude: 48.85, longitude: 2.35 }
]

describe('parseCityQuery', () => {
  it('keeps a plain city name', () => {
    expect(parseCityQuery('Montréal')).toEqual({ name: 'Montréal' })
  })

  it('splits a country code', () => {
    expect(parseCityQuery('Paris, FR')).toEqual({ name: 'Paris', countryCode: 'FR' })
    expect(parseCityQuery('Montréal, CA')).toEqual({ name: 'Montréal', countryCode: 'CA' })
  })

  it('splits a country name', () => {
    expect(parseCityQuery('Montréal, Canada')).toEqual({ name: 'Montréal', country: 'Canada' })
  })
})

describe('pickPlace', () => {
  it('returns the city that matches the country code', () => {
    const place = pickPlace(paris, { name: 'Paris', countryCode: 'FR' })
    expect(place.country_code).toBe('FR')
  })

  it('returns null when the country code is absent', () => {
    expect(pickPlace(paris, { name: 'Paris', countryCode: 'ZZ' })).toBeNull()
  })

  it('falls back to the first hit when no country is given', () => {
    expect(pickPlace(paris, { name: 'Paris' }).country_code).toBe('US')
  })
})
