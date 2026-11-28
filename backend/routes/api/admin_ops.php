<?php

use App\Http\Controllers\Api\SettingController;
use Illuminate\Support\Facades\Route;

Route::get('/settings/cooking-surcharge', [SettingController::class, 'getCookingSurcharge']);

Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/admin/settings', [SettingController::class, 'adminIndex']);
    Route::put('/admin/settings/cooking-surcharge', [SettingController::class, 'updateCookingSurcharge']);
});
