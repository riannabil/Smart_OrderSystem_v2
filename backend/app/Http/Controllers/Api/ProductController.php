<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    use ApiResponse;

    // Kontrak 2.1: Katalog Publik
    public function publicIndex(): JsonResponse
    {
        $products = Product::where('is_active', true)
            ->orderBy('id')
            ->get();

        return $this->successResponse($products, 'Daftar produk katalog');
    }

    // Kontrak 2.2: Daftar Produk Admin (termasuk nonaktif)
    public function adminIndex(): JsonResponse
    {
        $products = Product::orderByDesc('id')->get();

        return $this->successResponse($products, 'Daftar semua produk admin');
    }

    // Kontrak 2.3: Tambah Produk (multipart/form-data)
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'base_price' => ['required', 'integer', 'min:0'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('products', 'public');
        }

        $product = Product::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'base_price' => $validated['base_price'],
            'photo_path' => $photoPath,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return $this->successResponse($product, 'Produk berhasil ditambahkan', 201);
    }

    // Kontrak 2.3: Update Produk (via POST + _method=PUT)
    public function update(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'base_price' => ['required', 'integer', 'min:0'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        if ($request->hasFile('photo')) {
            if ($product->photo_path && Storage::disk('public')->exists($product->photo_path)) {
                Storage::disk('public')->delete($product->photo_path);
            }
            $product->photo_path = $request->file('photo')->store('products', 'public');
        }

        $product->name = $validated['name'];
        $product->description = $validated['description'] ?? null;
        $product->base_price = $validated['base_price'];
        if ($request->has('is_active')) {
            $product->is_active = $request->boolean('is_active');
        }
        $product->save();

        return $this->successResponse($product, 'Produk berhasil diperbarui');
    }

    // Kontrak 2.3: Toggle Aktif/Nonaktif
    public function toggleStatus(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $product->update(['is_active' => $validated['is_active']]);

        return $this->successResponse($product, 'Status produk berhasil diperbarui');
    }
}
