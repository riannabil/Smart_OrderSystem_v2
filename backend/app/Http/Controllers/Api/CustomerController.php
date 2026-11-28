<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Support\PhoneNormalizer;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    use ApiResponse;

    public function lookupByPhone(Request $request): JsonResponse
    {
        $request->validate([
            'phone' => ['required', 'string', 'min:8'],
        ]);

        $normalized = PhoneNormalizer::normalize($request->query('phone'));
        $customer = Customer::where('phone_number', $normalized)->first();

        if (!$customer) {
            return $this->errorResponse('Customer dengan nomor WhatsApp tersebut tidak ditemukan.', 404);
        }

        return $this->successResponse($customer, 'Data customer ditemukan');
    }
}
