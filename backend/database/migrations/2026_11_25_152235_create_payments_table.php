<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained('orders')->cascadeOnDelete();
            $table->string('payment_method', 20); // midtrans, manual
            $table->string('payment_status', 20)->default('pending'); // pending, paid, failed, expired
            $table->unsignedInteger('amount');
            $table->string('gateway_order_id', 100)->nullable()->unique();
            $table->string('snap_token')->nullable();
            $table->string('payment_reference')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
        DB::statement("ALTER TABLE payments ADD CONSTRAINT payments_method_check CHECK (payment_method IN ('midtrans', 'manual'))");
        DB::statement("ALTER TABLE payments ADD CONSTRAINT payments_status_check CHECK (payment_status IN ('pending', 'paid', 'failed', 'expired'))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
