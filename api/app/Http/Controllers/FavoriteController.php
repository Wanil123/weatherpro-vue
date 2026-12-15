<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    private const MAX = 10;

    public function index(Request $request)
    {
        $client = $this->clientId($request);
        if ($client === null) {
            return $this->unknownClient();
        }

        $rows = Favorite::query()
            ->where('client_id', $client)
            ->latest()
            ->limit(self::MAX)
            ->get(['id', 'name', 'created_at']);

        return response()->json($rows);
    }

    public function store(Request $request)
    {
        $client = $this->clientId($request);
        if ($client === null) {
            return $this->unknownClient();
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
        ]);
        $name = trim($data['name']);
        if ($name === '') {
            return response()->json(['message' => 'Nom de ville requis.'], 422);
        }

        $existing = Favorite::query()
            ->where('client_id', $client)
            ->whereRaw('lower(name) = ?', [mb_strtolower($name)])
            ->first();

        if ($existing) {
            return response()->json($existing);
        }

        $count = Favorite::query()->where('client_id', $client)->count();
        if ($count >= self::MAX) {
            return response()->json(['message' => 'Limite de 10 favoris atteinte.'], 422);
        }

        $favorite = Favorite::query()->create([
            'client_id' => $client,
            'name' => $name,
        ]);

        return response()->json($favorite, 201);
    }

    public function destroy(Request $request, int $favorite)
    {
        $client = $this->clientId($request);
        if ($client === null) {
            return $this->unknownClient();
        }

        $row = Favorite::query()
            ->where('id', $favorite)
            ->where('client_id', $client)
            ->first();

        if (! $row) {
            return response()->json(['message' => 'Favori introuvable.'], 404);
        }

        $row->delete();

        return response()->noContent();
    }

    public function clear(Request $request)
    {
        $client = $this->clientId($request);
        if ($client === null) {
            return $this->unknownClient();
        }

        Favorite::query()->where('client_id', $client)->delete();

        return response()->noContent();
    }

    private function clientId(Request $request): ?string
    {
        $id = (string) $request->header('X-Client-Id', '');
        if (! preg_match('/^[A-Za-z0-9-]{8,64}$/', $id)) {
            return null;
        }

        return $id;
    }

    private function unknownClient()
    {
        return response()->json(['message' => 'Client inconnu.'], 401);
    }
}
