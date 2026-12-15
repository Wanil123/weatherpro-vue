// Open-Meteo cherche un nom de ville, pas « Paris, FR ».
// On sépare le pays quand il est collé à la suite.
export function parseCityQuery(input) {
  const raw = String(input || '').trim()
  if (!raw) return { name: '' }

  const parts = raw.split(',').map((part) => part.trim()).filter(Boolean)
  if (parts.length < 2) return { name: raw }

  const tail = parts[parts.length - 1]
  const name = parts.slice(0, -1).join(', ')
  if (/^[a-z]{2}$/i.test(tail)) {
    return { name, countryCode: tail.toUpperCase() }
  }
  return { name, country: tail }
}

export function pickPlace(results, parsed) {
  if (!Array.isArray(results) || results.length === 0) return null

  if (parsed?.countryCode) {
    const code = parsed.countryCode.toUpperCase()
    return results.find((row) => (row.country_code || '').toUpperCase() === code) || null
  }

  if (parsed?.country) {
    const want = parsed.country.toLowerCase()
    const match = results.find((row) => {
      const country = (row.country || '').toLowerCase()
      const code = (row.country_code || '').toLowerCase()
      return country === want || code === want
    })
    return match || results[0]
  }

  return results[0]
}
