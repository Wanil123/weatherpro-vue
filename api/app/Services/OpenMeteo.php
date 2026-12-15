<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class CityNotFound extends RuntimeException
{
}

class OpenMeteo
{
    private const CURRENT = 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure,visibility,uv_index';

    private const DAILY = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset';

    public function byCity(string $query, string $lang = 'fr'): array
    {
        $parsed = $this->parse($query);
        if ($parsed['name'] === '') {
            throw new CityNotFound('Ville introuvable');
        }

        $geo = Http::timeout(8)
            ->get('https://geocoding-api.open-meteo.com/v1/search', [
                'name' => $parsed['name'],
                'count' => 8,
                'language' => $lang,
                'format' => 'json',
            ])
            ->throw()
            ->json();

        $place = $this->pick($geo['results'] ?? [], $parsed);
        if (! $place) {
            throw new CityNotFound('Ville introuvable');
        }

        $forecast = $this->forecast((float) $place['latitude'], (float) $place['longitude'], $lang);

        return $this->pack($place, $forecast);
    }

    public function byCoords(float $lat, float $lon, string $lang = 'fr'): array
    {
        $place = [
            'name' => '—',
            'country' => '',
            'country_code' => '',
            'latitude' => $lat,
            'longitude' => $lon,
        ];

        try {
            $geo = Http::timeout(8)
                ->get('https://api.bigdatacloud.net/data/reverse-geocode-client', [
                    'latitude' => $lat,
                    'longitude' => $lon,
                    'localityLanguage' => $lang,
                ])
                ->throw()
                ->json();

            $place['name'] = $geo['city'] ?? $geo['locality'] ?? '—';
            $place['country'] = $geo['countryName'] ?? '';
            $place['country_code'] = $geo['countryCode'] ?? '';
        } catch (\Throwable) {
            // le nom de la ville est utile, pas bloquant
        }

        return $this->pack($place, $this->forecast($lat, $lon, $lang));
    }

    private function forecast(float $lat, float $lon, string $lang): array
    {
        return Http::timeout(8)
            ->get('https://api.open-meteo.com/v1/forecast', [
                'latitude' => $lat,
                'longitude' => $lon,
                'current' => self::CURRENT,
                'daily' => self::DAILY,
                'timezone' => 'auto',
                'forecast_days' => 5,
                'wind_speed_unit' => 'kmh',
                'lang' => $lang,
            ])
            ->throw()
            ->json();
    }

    private function pack(array $place, array $forecast): array
    {
        return [
            'place' => [
                'name' => $place['name'] ?? '—',
                'country' => $place['country'] ?? ($place['country_code'] ?? ''),
                'countryCode' => $place['country_code'] ?? '',
                'lat' => $place['latitude'],
                'lon' => $place['longitude'],
            ],
            'current' => $forecast['current'] ?? null,
            'daily' => $forecast['daily'] ?? null,
            'utcOffsetSeconds' => $forecast['utc_offset_seconds'] ?? 0,
            'timezone' => $forecast['timezone'] ?? 'UTC',
        ];
    }

    private function parse(string $input): array
    {
        $raw = trim($input);
        if ($raw === '') {
            return ['name' => ''];
        }

        $parts = array_values(array_filter(array_map('trim', explode(',', $raw))));
        if (count($parts) < 2) {
            return ['name' => $raw];
        }

        $tail = $parts[count($parts) - 1];
        $name = implode(', ', array_slice($parts, 0, -1));

        if (preg_match('/^[a-z]{2}$/i', $tail)) {
            return ['name' => $name, 'countryCode' => strtoupper($tail)];
        }

        return ['name' => $name, 'country' => $tail];
    }

    private function pick(array $results, array $parsed): ?array
    {
        if ($results === []) {
            return null;
        }

        if (! empty($parsed['countryCode'])) {
            foreach ($results as $row) {
                if (strtoupper($row['country_code'] ?? '') === $parsed['countryCode']) {
                    return $row;
                }
            }

            return null;
        }

        if (! empty($parsed['country'])) {
            $want = mb_strtolower($parsed['country']);
            foreach ($results as $row) {
                $country = mb_strtolower($row['country'] ?? '');
                $code = mb_strtolower($row['country_code'] ?? '');
                if ($country === $want || $code === $want) {
                    return $row;
                }
            }
        }

        return $results[0];
    }
}
