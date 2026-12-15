// Score simple pour « est-ce agréable de sortir ».
// 100 = très bien, 0 = vraiment non.
export function outdoorScore({ temperature, windSpeed, precipitation, main } = {}) {
  const temp = Number(temperature)
  if (!Number.isFinite(temp)) return 0

  let score = 70

  if (temp >= 16 && temp <= 24) score += 20
  else if (temp >= 10 && temp <= 28) score += 8
  else if (temp < 0 || temp > 33) score -= 25
  else score -= 8

  const wind = Number(windSpeed) || 0
  if (wind > 40) score -= 25
  else if (wind > 25) score -= 12

  const rain = Number(precipitation) || 0
  if (rain > 70) score -= 30
  else if (rain > 40) score -= 15
  else if (rain > 20) score -= 6

  if (main === 'Thunderstorm') score -= 20
  if (main === 'Snow') score -= 10

  return Math.max(0, Math.min(100, Math.round(score)))
}
