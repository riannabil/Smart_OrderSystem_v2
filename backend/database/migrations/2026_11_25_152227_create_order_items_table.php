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
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            $table->date('scheduled_date');
            $table->string('product_name_snapshot');
            $table->string('variant_snapshot', 50)->nullable();
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('unit_price_snapshot');
            $table->boolean('is_cooked')->default(false);
            $table->unsignedInteger('cooking_surcharge_per_unit_snapshot')->default(0);
            $table->string('marinade', 100)->nullable();
            $table->text('special_request')->nullable();
            $table->string('kitchen_status', 20)->default('queued');
            $table->timestamps();
        });
        DB::statement("ALTER TABLE order_items ADD CONSTRAINT order_items_kitchen_status_check CHECK (kitchen_status IN ('queued', 'cooking', 'ready'))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
