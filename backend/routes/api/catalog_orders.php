<?php

use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/products', [ProductController::class, 'publicIndex']);

Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/admin/products', [ProductController::class, 'adminIndex']);
    Route::post('/admin/products', [ProductController::class, 'store']);
    Route::put('/admin/products/{id}', [ProductController::class, 'update']);
    Route::patch('/admin/products/{id}/status', [ProductController::class, 'toggleStatus']);

    Route::get('/admin/customers', [CustomerController::class, 'lookupByPhone']);
});
