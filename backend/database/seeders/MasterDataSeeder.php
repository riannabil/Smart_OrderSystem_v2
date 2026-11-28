<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;

class MasterDataSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();

        Setting::updateOrCreate(
            ['setting_key' => 'cooking_surcharge'],
            [
                'setting_value' => '3500',
                'updated_by' => $admin?->id,
            ]
        );

        $products = [
            [
                'name' => 'Chicken Breast Herb & Garlic (200g)',
                'description' => 'Dada ayam fillet rendah lemak dengan marinasi bawang putih panggang dan rempah pilihan. Tinggi protein, cocok untuk meal prep harian.',
                'base_price' => 25000,
                'is_active' => true,
            ],
            [
                'name' => 'Crispy Chicken Katsu Fillet (180g)',
                'description' => 'Fillet dada ayam balut tepung panko renyah, siap goreng atau air-fry. Tersedia opsi mentah marinasi atau matang siap santap.',
                'base_price' => 27000,
                'is_active' => true,
            ],
            [
                'name' => 'Garlic Butter King Prawns (150g)',
                'description' => 'Udang kupas segar ukuran besar dengan bumbu mentega bawang putih gurih dan perasan lemon.',
                'base_price' => 34000,
                'is_active' => true,
            ],
            [
                'name' => 'Teriyaki Glazed Chicken Thigh (200g)',
                'description' => 'Paha ayam fillet tanpa tulang dengan saus teriyaki manis gurih autentik.',
                'base_price' => 26000,
                'is_active' => false,
            ],
        ];

        foreach ($products as $product) {
            Product::updateOrCreate(['name' => $product['name']], $product);
        }
    }
}
