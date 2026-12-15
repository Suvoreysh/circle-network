<?php

use App\Http\Controllers\{AuthController, NetworkController, PostController, ProfileController};
use Illuminate\Support\Facades\Route;

// Public routes, throttled to slow down password guessing
Route::middleware('throttle:10,1')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

// Everything below needs a valid Sanctum token
Route::middleware('auth:sanctum')->group(function () {
    Route::get('me', [AuthController::class, 'me']);
    Route::post('logout', [AuthController::class, 'logout']);

    Route::get('users/{user}', [ProfileController::class, 'show']);
    Route::post('profile', [ProfileController::class, 'update']);
    Route::get('discover', [NetworkController::class, 'discover']);
    Route::post('users/{user}/follow', [NetworkController::class, 'follow']);
    Route::get('stories', [PostController::class, 'stories']);
    Route::get('posts', [PostController::class, 'index']);
    Route::post('posts', [PostController::class, 'store']);
    Route::post('posts/{post}', [PostController::class, 'update']);
    Route::delete('posts/{post}', [PostController::class, 'destroy']);
    Route::post('posts/{post}/like', [PostController::class, 'like']);
    Route::post('posts/{post}/comments', [PostController::class, 'comment']);
    Route::post('posts/{post}/share', [PostController::class, 'share']);
});
