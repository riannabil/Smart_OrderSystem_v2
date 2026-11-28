<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Support\PhoneNormalizer;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

class PaymentController extends Controller
{
    use ApiResponse;

    private function parseOrderId(string|int $identifier): int
    {
        if (is_int($identifier) || ctype_digit((string) $identifier)) {
            return (int) $identifier;
        }
        $numeric = preg_replace('/\D+/', '', (string) $identifier);
        return $numeric !== '' ? (int) $numeric : 0;
    }

    // Publik: Buat / ambil Midtrans Snap Token untuk sebuah Order
    public function createMidtransSnap(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_identifier' => ['required'],
            'phone_number' => ['required', 'string', 'min:8', 'max:25'],
        ]);

        $orderId = $this->parseOrderId($validated['order_identifier']);
        $normalizedPhone = PhoneNormalizer::normalize($validated['phone_number']);

        $order = Order::with(['payment', 'items'])
            ->where('id', $orderId)
            ->where('customer_phone_snapshot', $normalizedPhone)
            ->first();

        if (!$order) {
            return $this->errorResponse('Pesanan tidak ditemukan atau nomor WhatsApp tidak cocok.', 404);
        }

        if ($order->order_status === 'cancelled') {
            return $this->errorResponse('Pesanan sudah dibatalkan.', 422);
        }

        $payment = $order->payment;
        if (!$payment) {
            $payment = Payment::create([
                'order_id' => $order->id,
                'payment_method' => 'midtrans',
                'payment_status' => 'pending',
                'amount' => $order->total_amount,
            ]);
        }

        if ($payment->payment_status === 'paid') {
            return $this->errorResponse('Tagihan pesanan ini sudah lunas.', 422);
        }

        $serverKey = (string) config('services.midtrans.server_key');
        $clientKey = (string) config('services.midtrans.client_key');
        $snapUrl = rtrim((string) config('services.midtrans.snap_url', 'https://app.sandbox.midtrans.com/snap/v1'), '/');
        $prefix = trim((string) config('services.midtrans.prefix', 'KF'));
        $isProduction = !str_contains($snapUrl, 'sandbox');

        if ($serverKey === '') {
            return $this->errorResponse('MIDTRANS_SERVER_KEY belum dikonfigurasi di backend/.env.', 500);
        }

        // Format: KF-607062500028-PM-0001-1732780000
        $gatewayOrderId = "{$prefix}-{$order->order_code}-" . now()->timestamp;

        $itemDetails = $order->items->map(function ($item) {
            $unitTotal = $item->unit_price_snapshot + $item->cooking_surcharge_per_unit_snapshot;
            $label = $item->product_name_snapshot . ($item->is_cooked ? ' (Matang)' : ' (Mentah)');
            return [
                'id' => (string) $item->product_id,
                'price' => $unitTotal,
                'quantity' => $item->quantity,
                'name' => mb_substr($label, 0, 50),
            ];
        })->values()->all();

        $midtransPayload = [
            'transaction_details' => [
                'order_id' => $gatewayOrderId,
                'gross_amount' => (int) $payment->amount,
            ],
            'customer_details' => [
                'first_name' => $order->customer_name_snapshot,
                'phone' => $order->customer_phone_snapshot,
                'shipping_address' => [
                    'first_name' => $order->customer_name_snapshot,
                    'phone' => $order->customer_phone_snapshot,
                    'address' => mb_substr($order->delivery_address_snapshot, 0, 200),
                ],
            ],
            'item_details' => $itemDetails,
        ];

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->post("{$snapUrl}/transactions", $midtransPayload);

        if (!$response->successful()) {
            return $this->errorResponse(
                'Gagal membuat transaksi Midtrans: ' . ($response->json('error_messages.0') ?? $response->body()),
                502
            );
        }

        $snapData = $response->json();

        $payment->update([
            'payment_method' => 'midtrans',
            'payment_status' => 'pending',
            'gateway_order_id' => $gatewayOrderId,
            'snap_token' => $snapData['token'] ?? null,
        ]);

        return $this->successResponse([
            'snap_token' => $snapData['token'] ?? null,
            'redirect_url' => $snapData['redirect_url'] ?? null,
            'client_key' => $clientKey,
            'is_production' => $isProduction,
            'gateway_order_id' => $gatewayOrderId,
        ], 'Snap token Midtrans berhasil dibuat');
    }

    // Publik: Webhook Notifikasi Midtrans (Idempotent + Verifikasi Signature SHA-512)
    public function midtransWebhook(Request $request): JsonResponse
    {
        $payload = $request->all();

        $gatewayOrderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');
        $transactionStatus = (string) ($payload['transaction_status'] ?? '');
        $fraudStatus = (string) ($payload['fraud_status'] ?? '');
        $transactionId = (string) ($payload['transaction_id'] ?? '');

        if ($gatewayOrderId === '' || $signatureKey === '') {
            return $this->errorResponse('Payload notifikasi Midtrans tidak lengkap.', 400);
        }

        $signingKey = (string) (config('services.midtrans.signature_key') ?: config('services.midtrans.server_key'));
        $expectedSignature = hash('sha512', $gatewayOrderId . $statusCode . $grossAmount . $signingKey);

        if (!hash_equals($expectedSignature, $signatureKey)) {
            return $this->errorResponse('Signature key Midtrans tidak valid.', 403);
        }

        $payment = Payment::with('order')
            ->where('gateway_order_id', $gatewayOrderId)
            ->first();

        if (!$payment) {
            return $this->errorResponse('Transaksi payment tidak ditemukan.', 404);
        }

        if ($payment->payment_status === 'paid') {
            return $this->successResponse($payment, 'Notifikasi sudah diproses sebelumnya (idempotent)');
        }

        $newPaymentStatus = null;

        if ($transactionStatus === 'capture') {
            $newPaymentStatus = ($fraudStatus === 'accept' || $fraudStatus === '') ? 'paid' : 'failed';
        } elseif ($transactionStatus === 'settlement') {
            $newPaymentStatus = 'paid';
        } elseif ($transactionStatus === 'pending') {
            $newPaymentStatus = 'pending';
        } elseif (in_array($transactionStatus, ['deny', 'cancel', 'failure'], true)) {
            $newPaymentStatus = 'failed';
        } elseif ($transactionStatus === 'expire') {
            $newPaymentStatus = 'expired';
        }

        if ($newPaymentStatus === null) {
            return $this->successResponse($payment, 'Status transaksi diabaikan');
        }

        DB::transaction(function () use ($payment, $newPaymentStatus, $transactionId) {
            $updateData = [
                'payment_status' => $newPaymentStatus,
                'payment_reference' => $transactionId !== '' ? $transactionId : $payment->payment_reference,
            ];

            if ($newPaymentStatus === 'paid') {
                $updateData['paid_at'] = now();
            }

            $payment->update($updateData);

            if ($newPaymentStatus === 'paid' && $payment->order && $payment->order->order_status === 'pending_payment') {
                $payment->order->update(['order_status' => 'confirmed']);
            }
        });

        return $this->successResponse($payment->fresh('order'), 'Webhook Midtrans berhasil diproses');
    }

    // Helper: Cek status transaksi langsung ke Midtrans API jika webhook belum masuk (berguna di localhost)
    private function syncMidtransStatusIfPending(Payment $payment): void
    {
        if (
            $payment->payment_method !== 'midtrans' ||
            $payment->payment_status !== 'pending' ||
            empty($payment->gateway_order_id)
        ) {
            return;
        }

        $serverKey = (string) config('services.midtrans.server_key');
        $apiUrl = rtrim((string) config('services.midtrans.api_url', 'https://api.sandbox.midtrans.com'), '/');

        if ($serverKey === '') {
            return;
        }

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->get("{$apiUrl}/v2/{$payment->gateway_order_id}/status");

        if (!$response->successful()) {
            return;
        }

        $data = $response->json();
        $transactionStatus = (string) ($data['transaction_status'] ?? '');
        $fraudStatus = (string) ($data['fraud_status'] ?? '');
        $transactionId = (string) ($data['transaction_id'] ?? '');

        $mappedStatus = null;
        if ($transactionStatus === 'capture') {
            $mappedStatus = ($fraudStatus === 'accept' || $fraudStatus === '') ? 'paid' : 'failed';
        } elseif ($transactionStatus === 'settlement') {
            $mappedStatus = 'paid';
        } elseif (in_array($transactionStatus, ['deny', 'cancel', 'failure'], true)) {
            $mappedStatus = 'failed';
        } elseif ($transactionStatus === 'expire') {
            $mappedStatus = 'expired';
        }

        if ($mappedStatus === null) {
            return;
        }

        DB::transaction(function () use ($payment, $mappedStatus, $transactionId) {
            $updateData = [
                'payment_status' => $mappedStatus,
                'payment_reference' => $transactionId !== '' ? $transactionId : $payment->payment_reference,
            ];

            if ($mappedStatus === 'paid') {
                $updateData['paid_at'] = now();
            }

            $payment->update($updateData);

            if ($mappedStatus === 'paid' && $payment->order && $payment->order->order_status === 'pending_payment') {
                $payment->order->update(['order_status' => 'confirmed']);
            }
        });
    }

    // Publik: Lacak Status Order & Pembayaran Pelanggan
    public function trackPublicOrder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_identifier' => ['required', 'string'],
            'phone_number' => ['required', 'string', 'min:8', 'max:25'],
        ]);

        $orderId = $this->parseOrderId($validated['order_identifier']);
        $normalizedPhone = PhoneNormalizer::normalize($validated['phone_number']);

        $order = Order::with(['items', 'payment'])
            ->where('id', $orderId)
            ->where('customer_phone_snapshot', $normalizedPhone)
            ->first();

        if (!$order) {
            return $this->errorResponse('Pesanan tidak ditemukan. Periksa kembali Kode Order dan Nomor WhatsApp Anda.', 404);
        }

        if ($order->payment) {
            $this->syncMidtransStatusIfPending($order->payment);
            $order->load(['items', 'payment']);
        }

        return $this->successResponse($order, 'Data pesanan berhasil ditemukan');
    }

    // Admin: Daftar Pembayaran Manual (method = 'manual')
    public function adminManualIndex(Request $request): JsonResponse
    {
        $query = Payment::with(['order.items'])
            ->where('payment_method', 'manual')
            ->orderByRaw("CASE WHEN payment_status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at');

        if ($status = $request->query('status')) {
            if ($status !== 'all') {
                $query->where('payment_status', $status);
            }
        }

        return $this->successResponse($query->get(), 'Daftar pembayaran manual berhasil dimuat');
    }

    // Admin: Verifikasi atau Tolak Pembayaran Manual
    public function verifyManual(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'in:approve,reject'],
            'payment_reference' => ['nullable', 'string', 'max:255'],
        ]);

        $payment = Payment::with('order')->findOrFail($id);

        if ($payment->payment_method !== 'manual') {
            return $this->errorResponse('Hanya pembayaran metode manual yang dapat diverifikasi di sini.', 422);
        }

        if ($payment->payment_status === 'paid') {
            return $this->errorResponse('Pembayaran ini sudah berstatus paid.', 422);
        }

        DB::transaction(function () use ($payment, $validated) {
            if ($validated['action'] === 'approve') {
                $payment->update([
                    'payment_status' => 'paid',
                    'payment_reference' => $validated['payment_reference'] ?: ('MANUAL-VERIFIED-' . now()->format('YmdHis')),
                    'paid_at' => now(),
                ]);

                if ($payment->order && $payment->order->order_status === 'pending_payment') {
                    $payment->order->update(['order_status' => 'confirmed']);
                }
            } else {
                $payment->update([
                    'payment_status' => 'failed',
                    'payment_reference' => $validated['payment_reference'] ?: 'Ditolak oleh Admin',
                ]);
            }
        });

        return $this->successResponse(
            $payment->fresh(['order.items']),
            $validated['action'] === 'approve'
                ? 'Pembayaran manual disetujui & order otomatis terkonfirmasi.'
                : 'Pembayaran manual ditolak.'
        );
    }
}
