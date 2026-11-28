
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
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained('customers')->restrictOnDelete();
            $table->string('customer_name_snapshot');
            $table->string('customer_phone_snapshot', 25);
            $table->string('order_type', 20); // regular, subscription
            $table->unsignedSmallInteger('subscription_duration_days')->nullable();
            $table->date('subscription_start_date')->nullable();
            $table->date('subscription_end_date')->nullable();
            $table->string('order_status', 30)->default('pending_payment');
            $table->unsignedInteger('total_amount');
            $table->text('delivery_address_snapshot');
            $table->text('delivery_maps_url_snapshot')->nullable();
            $table->text('customer_note')->nullable();
            $table->timestamps();
        });
        DB::statement("ALTER TABLE orders ADD CONSTRAINT orders_type_check CHECK (order_type IN ('regular', 'subscription'))");
        DB::statement("ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (order_status IN ('pending_payment', 'confirmed', 'processing', 'completed', 'cancelled'))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
