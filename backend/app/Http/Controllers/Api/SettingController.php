<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    use ApiResponse;

    // Kontrak 3.1: Publik untuk kalkulasi estimasi checkout
    public function getCookingSurcharge(): JsonResponse
    {
        $setting = Setting::where('setting_key', 'cooking_surcharge')->first();

        return $this->successResponse([
            'key' => 'cooking_surcharge',
            'value' => (int) ($setting?->setting_value ?? 0),
        ], 'Cooking surcharge berhasil dimuat');
    }

    // Kontrak 3.2: Admin detail settings
    public function adminIndex(): JsonResponse
    {
        $setting = Setting::with('updater:id,name,email')
            ->where('setting_key', 'cooking_surcharge')
            ->first();

        return $this->successResponse([
            'key' => 'cooking_surcharge',
            'value' => (int) ($setting?->setting_value ?? 0),
            'updated_by' => $setting?->updater ? [
                'id' => $setting->updater->id,
                'name' => $setting->updater->name,
            ] : null,
            'updated_at' => $setting?->updated_at?->toIso8601String(),
        ], 'Pengaturan admin berhasil dimuat');
    }

    // Kontrak 3.3: Update nilai surcharge
    public function updateCookingSurcharge(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'value' => ['required', 'integer', 'min:0'],
        ]);

        $setting = Setting::updateOrCreate(
            ['setting_key' => 'cooking_surcharge'],
            [
                'setting_value' => (string) $validated['value'],
                'updated_by' => $request->user()->id,
            ]
        );

        $setting->load('updater:id,name,email');

        return $this->successResponse([
            'key' => 'cooking_surcharge',
            'value' => (int) $setting->setting_value,
            'updated_by' => [
                'id' => $setting->updater->id,
                'name' => $setting->updater->name,
            ],
            'updated_at' => $setting->updated_at?->toIso8601String(),
        ], 'Biaya masak (cooking surcharge) berhasil diperbarui');
    }
}
