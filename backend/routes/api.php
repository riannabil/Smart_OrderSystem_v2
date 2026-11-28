<?php

use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    require __DIR__ . '/api/auth.php';
    require __DIR__ . '/api/catalog_orders.php';
    // require __DIR__ . '/api/operations_ai.php';
    require __DIR__ . '/api/admin_ops.php';
    require __DIR__ . '/api/payments_kitchen_delivery.php';
});
