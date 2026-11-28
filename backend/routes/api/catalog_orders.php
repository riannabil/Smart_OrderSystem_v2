<?php

use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

// Public Storefront & Guest Checkout Endpoints
Route::get('/products', [ProductController::class, 'publicIndex']);
Route::post('/orders/quote', [OrderController::class, 'quote']);
Route::post('/orders', [OrderController::class, 'store']);
Route::post('/orders/parse-whatsapp', [OrderController::class, 'parseWhatsapp']);

// Admin Protected Endpoints
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/admin/products', [ProductController::class, 'adminIndex']);
    Route::post('/admin/products', [ProductController::class, 'store']);
    Route::put('/admin/products/{id}', [ProductController::class, 'update']);
    Route::patch('/admin/products/{id}/status', [ProductController::class, 'toggleStatus']);

    Route::get('/admin/customers', [CustomerController::class, 'lookupByPhone']);

    Route::get('/admin/orders', [OrderController::class, 'adminIndex']);
    Route::get('/admin/orders/{id}', [OrderController::class, 'adminShow']);
    Route::patch('/admin/orders/{id}/status', [OrderController::class, 'updateStatus']);
});
