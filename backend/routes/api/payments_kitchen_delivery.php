<?php

use App\Http\Controllers\Api\PaymentController;
use Illuminate\Support\Facades\Route;

// Public Payment & Order Tracking Endpoints
Route::post('/payments/midtrans/snap', [PaymentController::class, 'createMidtransSnap']);
Route::post('/payments/midtrans/webhook', [PaymentController::class, 'midtransWebhook']);
Route::get('/orders/track', [PaymentController::class, 'trackPublicOrder']);

// Admin Manual Payment Verification Endpoints
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/admin/payments/manual', [PaymentController::class, 'adminManualIndex']);
    Route::patch('/admin/payments/{id}/verify', [PaymentController::class, 'verifyManual']);
});
