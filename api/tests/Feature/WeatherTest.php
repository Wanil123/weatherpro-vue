<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class WeatherTest extends TestCase
{
    use RefreshDatabase;

    public function test_paris_fr_returns_the_french_city(): void
    {
        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([
                'results' => [
                    $this->place('Paris', 'US', 33.6, -95.5),
                    $this->place('Paris', 'FR', 48.85, 2.35),
                ],
            ]),
            'api.open-meteo.com/*' => Http::response($this->forecast()),
        ]);

        $response = $this->getJson('/api/weather?q=Paris,%20FR&lang=fr');

        $response->assertOk()
            ->assertJsonPath('place.name', 'Paris')
            ->assertJsonPath('place.countryCode', 'FR')
            ->assertJsonPath('current.temperature_2m', 11.5);

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'api.open-meteo.com')
                && str_contains($request->url(), 'latitude=48.85');
        });
    }

    public function test_unknown_country_code_is_a_404(): void
    {
        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([
                'results' => [$this->place('Paris', 'FR', 48.85, 2.35)],
            ]),
        ]);

        $this->getJson('/api/weather?q=Paris,%20ZZ')->assertNotFound();
    }

    public function test_second_call_uses_the_cache(): void
    {
        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([
                'results' => [$this->place('Lyon', 'FR', 45.75, 4.85)],
            ]),
            'api.open-meteo.com/*' => Http::response($this->forecast()),
        ]);

        $this->getJson('/api/weather?q=Lyon')->assertOk();
        $this->getJson('/api/weather?q=Lyon')->assertOk();

        Http::assertSentCount(2);
    }

    public function test_missing_query_is_rejected(): void
    {
        $this->getJson('/api/weather')->assertStatus(422);
    }

    private function place(string $name, string $code, float $lat, float $lon): array
    {
        return [
            'name' => $name,
            'country' => $code === 'FR' ? 'France' : 'United States',
            'country_code' => $code,
            'latitude' => $lat,
            'longitude' => $lon,
        ];
    }

    private function forecast(): array
    {
        return [
            'current' => [
                'temperature_2m' => 11.5,
                'weather_code' => 1,
                'is_day' => 1,
            ],
            'daily' => [
                'time' => ['2026-12-15'],
            ],
            'utc_offset_seconds' => 3600,
            'timezone' => 'Europe/Paris',
        ];
    }
}
