<?php

use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\WeatherController;
use Illuminate\Support\Facades\Route;

Route::get('/weather', [WeatherController::class, 'show']);

Route::get('/favorites', [FavoriteController::class, 'index']);
Route::post('/favorites', [FavoriteController::class, 'store']);
Route::delete('/favorites', [FavoriteController::class, 'clear']);
Route::delete('/favorites/{favorite}', [FavoriteController::class, 'destroy']);
