<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Setting;
use App\Support\PhoneNormalizer;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    use ApiResponse;

    private function getCurrentSurcharge(): int
    {
        return (int) (Setting::where('setting_key', 'cooking_surcharge')->value('setting_value') ?? 0);
    }

    // Kontrak 4.1: Hitung estimasi harga sebelum checkout
    public function quote(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.is_cooked' => ['required', 'boolean'],
        ]);

        $surchargeRate = $this->getCurrentSurcharge();
        $products = Product::whereIn('id', collect($validated['items'])->pluck('product_id'))
            ->get()
            ->keyBy('id');

        $subtotalBase = 0;
        $subtotalSurcharge = 0;
        $breakdown = [];

        foreach ($validated['items'] as $row) {
            $product = $products->get($row['product_id']);
            if (!$product || !$product->is_active) {
                return $this->errorResponse("Produk dengan ID {$row['product_id']} tidak tersedia.", 422);
            }

            $qty = (int) $row['quantity'];
            $isCooked = (bool) $row['is_cooked'];
            $unitSurcharge = $isCooked ? $surchargeRate : 0;
            $lineTotal = ($product->base_price + $unitSurcharge) * $qty;

            $subtotalBase += $product->base_price * $qty;
            $subtotalSurcharge += $unitSurcharge * $qty;

            $breakdown[] = [
                'product_id' => $product->id,
                'product_name' => $product->name,
                'quantity' => $qty,
                'is_cooked' => $isCooked,
                'unit_price' => $product->base_price,
                'cooking_surcharge_per_unit' => $unitSurcharge,
                'line_total' => $lineTotal,
            ];
        }

        return $this->successResponse([
            'cooking_surcharge_rate' => $surchargeRate,
            'subtotal_base' => $subtotalBase,
            'subtotal_surcharge' => $subtotalSurcharge,
            'total_amount' => $subtotalBase + $subtotalSurcharge,
            'items' => $breakdown,
        ], 'Estimasi harga berhasil dihitung');
    }

    // Kontrak 4.2: Buat Regular Order sesuai kolom snapshot PRD
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:255'],
            'phone_number' => ['required', 'string', 'min:8', 'max:25'],
            'delivery_address' => ['required', 'string', 'max:1000'],
            'delivery_maps_url' => ['nullable', 'string', 'max:1000'],
            'scheduled_date' => ['required', 'date', 'after_or_equal:today'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'payment_method' => ['nullable', 'in:midtrans,manual'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.is_cooked' => ['required', 'boolean'],
        ]);

        $normalizedPhone = PhoneNormalizer::normalize($validated['phone_number']);
        $surchargeRate = $this->getCurrentSurcharge();
        $products = Product::whereIn('id', collect($validated['items'])->pluck('product_id'))
            ->get()
            ->keyBy('id');

        foreach ($validated['items'] as $row) {
            $product = $products->get($row['product_id']);
            if (!$product || !$product->is_active) {
                return $this->errorResponse("Produk '{$product?->name}' sedang nonaktif.", 422);
            }
        }

        $order = DB::transaction(function () use ($validated, $normalizedPhone, $surchargeRate, $products) {
            $customer = Customer::firstOrCreate(
                ['phone_number' => $normalizedPhone],
                ['name' => $validated['customer_name']]
            );

            if ($customer->name !== $validated['customer_name']) {
                $customer->update(['name' => $validated['customer_name']]);
            }

            $totalAmount = 0;
            $preparedItems = [];

            foreach ($validated['items'] as $row) {
                $product = $products->get($row['product_id']);
                $qty = (int) $row['quantity'];
                $isCooked = (bool) $row['is_cooked'];
                $unitSurcharge = $isCooked ? $surchargeRate : 0;

                $totalAmount += ($product->base_price + $unitSurcharge) * $qty;

                $preparedItems[] = [
                    'product_id' => $product->id,
                    'product_name_snapshot' => $product->name,
                    'scheduled_date' => $validated['scheduled_date'],
                    'quantity' => $qty,
                    'unit_price_snapshot' => $product->base_price,
                    'is_cooked' => $isCooked,
                    'cooking_surcharge_per_unit_snapshot' => $unitSurcharge,
                    'kitchen_status' => 'queued',
                ];
            }

            $createdOrder = Order::create([
                'customer_id' => $customer->id,
                'customer_name_snapshot' => $validated['customer_name'],
                'customer_phone_snapshot' => $normalizedPhone,
                'order_type' => 'regular',
                'subscription_duration_days' => null,
                'subscription_start_date' => null,
                'subscription_end_date' => null,
                'order_status' => 'pending_payment',
                'total_amount' => $totalAmount,
                'delivery_address_snapshot' => $validated['delivery_address'],
                'delivery_maps_url_snapshot' => $validated['delivery_maps_url'] ?? null,
                'customer_note' => $validated['notes'] ?? null,
            ]);

            foreach ($preparedItems as $itemData) {
                $createdOrder->items()->create($itemData);
            }

            Payment::create([
                'order_id' => $createdOrder->id,
                'payment_method' => $validated['payment_method'] ?? 'manual',
                'payment_status' => 'pending',
                'amount' => $totalAmount,
            ]);

            return $createdOrder->load(['customer', 'items.product', 'payment']);
        });

        return $this->successResponse($order, 'Pesanan berhasil dibuat', 201);
    }

    // Kontrak 4.3: Rule-based WhatsApp Paste Parser
    public function parseWhatsapp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'raw_text' => ['required', 'string', 'min:5'],
        ]);

        $lines = preg_split('/\r\n|\r|\n/', $validated['raw_text']);

        $customerName = '';
        $phoneNumber = '';
        $deliveryAddress = '';
        $scheduledDate = now()->addDay()->toDateString();
        $notes = '';

        $activeProducts = Product::where('is_active', true)->get();
        $matchedItems = [];
        $unmatchedLines = [];

        foreach ($lines as $rawLine) {
            $line = trim($rawLine);
            if ($line === '') {
                continue;
            }

            if (preg_match('/^(nama|name)\s*[:=-]\s*(.+)$/i', $line, $m)) {
                $customerName = trim($m[2]);
                continue;
            }
            if (preg_match('/^(wa|whatsapp|hp|no\.?\s*hp|telp|phone)\s*[:=-]\s*(.+)$/i', $line, $m)) {
                $phoneNumber = PhoneNormalizer::normalize(trim($m[2]));
                continue;
            }
            if (preg_match('/^(alamat|address|kirim ke)\s*[:=-]\s*(.+)$/i', $line, $m)) {
                $deliveryAddress = trim($m[2]);
                continue;
            }
            if (preg_match('/^(tanggal|tgl|date|jadwal)\s*[:=-]\s*(\d{4}-\d{2}-\d{2})$/i', $line, $m)) {
                $scheduledDate = trim($m[2]);
                continue;
            }
            if (preg_match('/^(catatan|note|notes)\s*[:=-]\s*(.+)$/i', $line, $m)) {
                $notes = trim($m[2]);
                continue;
            }

            if (preg_match('/^[-*•]?\s*(\d+)\s*x?\s+(.+)$/i', $line, $m)) {
                $qty = max(1, (int) $m[1]);
                $itemDesc = trim($m[2]);
                $isCooked = (bool) preg_match('/\b(matang|cooked|masak|goreng|panggang)\b/i', $itemDesc);
                $cleanSearch = trim(preg_replace('/\(.*?\)|\b(matang|mentah|cooked|raw)\b/i', '', $itemDesc));

                $foundProduct = $activeProducts->first(function ($product) use ($cleanSearch) {
                    $pName = strtolower($product->name);
                    $needle = strtolower($cleanSearch);
                    return $needle !== '' && (str_contains($pName, $needle) || str_contains($needle, $pName));
                });

                if (!$foundProduct && $cleanSearch !== '') {
                    $keywords = array_filter(explode(' ', strtolower($cleanSearch)), fn($w) => strlen($w) >= 4);
                    $foundProduct = $activeProducts->first(function ($product) use ($keywords) {
                        $pName = strtolower($product->name);
                        foreach ($keywords as $kw) {
                            if (str_contains($pName, $kw)) {
                                return true;
                            }
                        }
                        return false;
                    });
                }

                if ($foundProduct) {
                    $matchedItems[] = [
                        'product_id' => $foundProduct->id,
                        'product_name' => $foundProduct->name,
                        'quantity' => $qty,
                        'is_cooked' => $isCooked,
                    ];
                } else {
                    $unmatchedLines[] = $line;
                }
            }
        }

        return $this->successResponse([
            'customer_name' => $customerName,
            'phone_number' => $phoneNumber,
            'delivery_address' => $deliveryAddress,
            'scheduled_date' => $scheduledDate,
            'notes' => $notes,
            'items' => $matchedItems,
            'unmatched_lines' => $unmatchedLines,
        ], 'Teks WhatsApp berhasil diparsing');
    }

    // Kontrak 4.5: Daftar Order Admin
    public function adminIndex(Request $request): JsonResponse
    {
        $query = Order::with(['customer', 'payment', 'items.product'])
            ->orderByDesc('created_at');

        if ($status = $request->query('status')) {
            if ($status !== 'all') {
                $query->where('order_status', $status);
            }
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $normalizedPhone = PhoneNormalizer::normalize($search);
            $numericId = preg_replace('/\D+/', '', $search);

            $query->where(function ($q) use ($search, $normalizedPhone, $numericId) {
                $q->where('customer_name_snapshot', 'ILIKE', "%{$search}%")
                    ->orWhere('customer_phone_snapshot', 'LIKE', "%{$search}%");

                if ($normalizedPhone !== '') {
                    $q->orWhere('customer_phone_snapshot', 'LIKE', "%{$normalizedPhone}%");
                }
                if ($numericId !== '' && str_starts_with(strtoupper($search), 'PM')) {
                    $q->orWhere('id', (int) $numericId);
                } elseif (ctype_digit($search)) {
                    $q->orWhere('id', (int) $search);
                }
            });
        }

        return $this->successResponse($query->get(), 'Daftar pesanan berhasil dimuat');
    }

    // Kontrak 4.6: Detail Satu Order
    public function adminShow(int $id): JsonResponse
    {
        $order = Order::with(['customer', 'items.product', 'items.delivery.courier', 'payment'])
            ->findOrFail($id);

        return $this->successResponse($order, 'Detail pesanan berhasil dimuat');
    }

    // Kontrak 4.7: Ubah Status Order
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'order_status' => ['required', 'in:pending_payment,confirmed,processing,completed,cancelled'],
        ]);

        $order = Order::findOrFail($id);
        $current = $order->order_status;
        $next = $validated['order_status'];

        $allowedTransitions = [
            'pending_payment' => ['confirmed', 'cancelled'],
            'confirmed' => ['processing', 'cancelled'],
            'processing' => ['completed'],
            'completed' => [],
            'cancelled' => [],
        ];

        if ($current === $next) {
            return $this->successResponse($order->load(['customer', 'payment', 'items.product']), 'Status pesanan tidak berubah');
        }

        if (!in_array($next, $allowedTransitions[$current] ?? [], true)) {
            return $this->errorResponse(
                "Transisi status dari '{$current}' ke '{$next}' tidak diizinkan.",
                422
            );
        }

        $order->update(['order_status' => $next]);

        return $this->successResponse(
            $order->load(['customer', 'payment', 'items.product']),
            'Status pesanan berhasil diperbarui'
        );
    }
}
