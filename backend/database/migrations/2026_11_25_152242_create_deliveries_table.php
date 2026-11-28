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
        Schema::create('deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained('customers')->restrictOnDelete();
            $table->foreignId('courier_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('delivery_date');
            $table->text('delivery_address');
            $table->text('delivery_maps_url')->nullable();
            $table->string('delivery_status', 20)->default('pending'); // pending, delivering, delivered
            $table->text('delivery_note')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamps();

            $table->unique(['customer_id', 'delivery_date']);
        });
        DB::statement("ALTER TABLE deliveries ADD CONSTRAINT deliveries_status_check CHECK (delivery_status IN ('pending', 'delivering', 'delivered'))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('deliveries');
    }
};
