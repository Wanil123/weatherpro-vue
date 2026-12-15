<?php

namespace App\Http\Controllers;

use App\Services\CityNotFound;
use App\Services\OpenMeteo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class WeatherController extends Controller
{
    public function show(Request $request, OpenMeteo $meteo)
    {
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
            'lat' => ['nullable', 'numeric', 'between:-90,90'],
            'lon' => ['nullable', 'numeric', 'between:-180,180'],
            'lang' => ['nullable', 'in:fr,en'],
        ]);

        $lang = $data['lang'] ?? 'fr';
        $query = isset($data['q']) ? trim($data['q']) : '';
        $hasCoords = isset($data['lat'], $data['lon']);

        if ($query === '' && ! $hasCoords) {
            return response()->json(['message' => 'Ville ou coordonnées requises.'], 422);
        }

        $key = $query !== ''
            ? 'weather:q:'.mb_strtolower($query).':'.$lang
            : 'weather:c:'.round((float) $data['lat'], 2).':'.round((float) $data['lon'], 2).':'.$lang;

        try {
            $payload = Cache::get($key);
            if (! $payload) {
                $payload = $query !== ''
                    ? $meteo->byCity($query, $lang)
                    : $meteo->byCoords((float) $data['lat'], (float) $data['lon'], $lang);
                Cache::put($key, $payload, now()->addMinutes(10));
            }
        } catch (CityNotFound) {
            return response()->json(['message' => 'Ville introuvable.'], 404);
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['message' => 'Service météo indisponible.'], 502);
        }

        return response()->json($payload);
    }
}
