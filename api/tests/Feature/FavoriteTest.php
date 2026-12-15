<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FavoriteTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_client_only_sees_its_own_favorites(): void
    {
        $alice = ['X-Client-Id' => 'alice-1111'];
        $bob = ['X-Client-Id' => 'bob-22222'];

        $this->postJson('/api/favorites', ['name' => 'Montréal, CA'], $alice)
            ->assertCreated()
            ->assertJsonPath('name', 'Montréal, CA');

        $this->postJson('/api/favorites', ['name' => 'Paris, FR'], $bob)->assertCreated();

        $this->getJson('/api/favorites', $alice)
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.name', 'Montréal, CA');
    }

    public function test_duplicate_name_is_not_stored_twice(): void
    {
        $headers = ['X-Client-Id' => 'alice-1111'];

        $this->postJson('/api/favorites', ['name' => 'Paris, FR'], $headers)->assertCreated();
        $this->postJson('/api/favorites', ['name' => 'paris, fr'], $headers)->assertOk();

        $this->getJson('/api/favorites', $headers)->assertJsonCount(1);
    }

    public function test_delete_does_not_touch_another_client(): void
    {
        $alice = ['X-Client-Id' => 'alice-1111'];
        $bob = ['X-Client-Id' => 'bob-22222'];

        $id = $this->postJson('/api/favorites', ['name' => 'Lyon, FR'], $alice)
            ->json('id');

        $this->deleteJson('/api/favorites/'.$id, [], $bob)->assertNotFound();
        $this->getJson('/api/favorites', $alice)->assertJsonCount(1);

        $this->deleteJson('/api/favorites/'.$id, [], $alice)->assertNoContent();
        $this->getJson('/api/favorites', $alice)->assertJsonCount(0);
    }

    public function test_missing_client_header_is_rejected(): void
    {
        $this->getJson('/api/favorites')->assertUnauthorized();
    }

    public function test_clear_removes_only_that_client(): void
    {
        $alice = ['X-Client-Id' => 'alice-1111'];
        $bob = ['X-Client-Id' => 'bob-22222'];

        $this->postJson('/api/favorites', ['name' => 'Québec, CA'], $alice)->assertCreated();
        $this->postJson('/api/favorites', ['name' => 'Lille, FR'], $bob)->assertCreated();

        $this->deleteJson('/api/favorites', [], $alice)->assertNoContent();

        $this->getJson('/api/favorites', $alice)->assertJsonCount(0);
        $this->getJson('/api/favorites', $bob)->assertJsonCount(1);
    }
}
