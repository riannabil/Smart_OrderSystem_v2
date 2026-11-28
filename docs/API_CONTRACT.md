# API Contract: PrepMaster V2 (Core Specification)

**Versi:** 1.4 — Final (100% Synced with Team Execution Playbook & SQL Schema)

**Base URL:** `/api/v1`

**Header Wajib:**

- `Content-Type: application/json` _(kecuali endpoint upload foto menggunakan `multipart/form-data`)_

- `Accept: application/json`

- `Authorization: Bearer <token>` _(Khusus endpoint internal Admin/Chef/Courier)_

---

## Standard JSON Response Format

### Sukses (200 OK / 201 Created)

```json
{
  "status": "success",
  "message": "Pesan deskriptif aksi (opsional)",
  "data": {}
}
```

Gagal Validasi (422 Unprocessable Content)

```json
{
  "status": "fail",
  "message": "Data yang dikirimkan tidak valid.",
  "errors": {
    "customer_phone": ["Nomor WhatsApp wajib diisi."],
    "items": ["Minimal satu produk harus dipilih."]
  }
}
```

Error Autentikasi / Otorisasi (401 Unauthorized / 403 Forbidden)

```json
{
  "status": "error",
  "message": "Anda tidak memiliki akses ke sumber daya ini."
}
```

## 1. Modul Autentikasi Internal (Staff Only)

- Owner BE: Rian | Consumer FE: Rian

- Catatan: Customer tidak menggunakan fitur Auth/Login (Guest Checkout).

### 1.1. Login Staf Internal (Admin, Chef, Courier)

- Method: POST

- Endpoint: /auth/login

- Auth: Public

Request Body:

```json
{
  "email": "admin@prepmaster.com",
  "password": "password123"
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "message": "Login berhasil",
  "data": {
    "token": "1|sanctum_token_string_here",
    "user": {
      "id": 1,
      "name": "Admin Utama",
      "email": "admin@prepmaster.com",
      "role": "admin"
    }
  }
}
```

### 1.2. Logout Staf

- Method: POST

- Endpoint: /auth/logout

- Auth: Sanctum (admin, chef, courier)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "message": "Logout berhasil"
}
```

### 1.3. Get Profile User Aktif

- Method: GET

- Endpoint: /auth/me

- Auth: Sanctum (admin, chef, courier)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "id": 1,
    "name": "Admin Utama",
    "email": "admin@prepmaster.com",
    "role": "admin"
  }
}
```

### 1.4. Daftar Akun Kurir Aktif (Untuk Dropdown Penugasan Admin)

- Method: GET

- Endpoint: /admin/couriers

- Auth: Sanctum (admin)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": [
    {
      "id": 3,
      "name": "Ahmad Kurir",
      "email": "courier@prepmaster.com",
      "is_active": true
    }
  ]
}
```

## 2. Modul Master Data Produk & Customer

- Owner BE: Ahmad | Consumer FE: Rian (Produk) & Silvi (Customer lookup)

### 2.1. Katalog Produk Aktif (Public Customer)

- Method: GET

- Endpoint: /products

- Auth: Public

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "name": "Fillet Dada Ayam",
      "description": "Dada ayam fillet bersih 200g, tinggi protein.",
      "base_price": 25000,
      "photo_url": "http://localhost:8000/storage/products/dada.jpg",
      "is_active": true
    },
    {
      "id": 2,
      "name": "Fillet Paha Ayam",
      "description": "Paha ayam fillet juicy 200g.",
      "base_price": 23000,
      "photo_url": "http://localhost:8000/storage/products/paha.jpg",
      "is_active": true
    }
  ]
}
```

### 2.2. Daftar Semua Produk Backoffice (Admin Only)

- Method: GET

- Endpoint: /admin/products

- Auth: Sanctum (admin)

Response Sukses (200 OK): Sama dengan 2.1, namun menyertakan produk dengan is_active: false.

### 2.3. CRUD Produk & Upload Foto (Admin Only)

- Create: POST /admin/products (multipart/form-data)

- Update: POST /admin/products/{id} dengan field \_method=PUT (multipart/form-data)

- Toggle Active: PATCH /admin/products/{id}/status (application/json)

- Auth: Sanctum (admin)

Form Fields (Create/Update):

name (string, wajib)

description (text, opsional)

base_price (integer >= 0, wajib)

photo (file image jpg/png/webp max 2MB, opsional -> disimpan ke Laravel Storage dan path-nya masuk kolom photo_path)

is_active (boolean, opsional, default true)

### 2.4. Pencarian Data Customer via WhatsApp (Admin Only)

- Method: GET

- Endpoint: /admin/customers?phone=081234567890

- Auth: Sanctum (admin)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "id": 5,
    "name": "Muhammad Rian",
    "phone_number": "6281234567890",
    "created_at": "2026-11-10T10:00:00Z"
  }
}
```

## 3. Modul Konfigurasi Global (Settings)

- Owner BE: Silvi | Consumer FE: Rian (Checkout estimation) & Silvi (Admin Settings)

### 3.1. Ambil Nilai Surcharge Kondisi Matang (Public)

- Method: GET

- Endpoint: /settings/cooking-surcharge

- Auth: Public

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "key": "cooking_surcharge",
    "value": 3000
  }
}
```

### 3.2. Detail Pengaturan & Riwayat Ubah Terakhir (Admin Only)

- Method: GET

- Endpoint: /admin/settings

- Auth: Sanctum (admin)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "key": "cooking_surcharge",
    "value": 3000,
    "updated_by": {
      "id": 1,
      "name": "Admin Utama"
    },
    "updated_at": "2026-11-10T09:00:00Z"
  }
}
```

### 3.3. Update Nilai Surcharge (Admin Only)

- Method: PUT

- Endpoint: /admin/settings/cooking-surcharge

- Auth: Sanctum (admin)

Request Body:

```json
{
  "value": 3500
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "message": "Biaya surcharge matang berhasil diperbarui.",
  "data": {
    "key": "cooking_surcharge",
    "value": 3500,
    "updated_by": 1,
    "updated_at": "2026-11-11T10:00:00Z"
  }
}
```

## 4. Modul Order & Subscription Builder

- Owner BE: Ahmad (4.1–4.4, 4.7, 4.8) & Silvi (4.5, 4.6)

- Consumer FE: Rian (4.1–4.4, 4.8) & Silvi (4.5, 4.6, 4.7)

### 4.1. Preview Kalkulasi Harga Keranjang / Subscription (Quote)

- Method: POST

- Endpoint: /orders/quote

- Auth: Public (Guest)

- Tujuan: Menghitung harga total dan surcharge langsung di backend sebelum customer menekan tombol Checkout (React dilarang menghitung total sendiri).

Request Body:

```json
{
  "order_type": "regular",
  "items": [
    {
      "product_id": 1,
      "quantity": 2,
      "is_cooked": true
    },
    {
      "product_id": 2,
      "quantity": 1,
      "is_cooked": false
    }
  ]
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "cooking_surcharge_per_unit": 3000,
    "items_breakdown": [
      {
        "product_id": 1,
        "product_name": "Fillet Dada Ayam",
        "quantity": 2,
        "unit_price": 25000,
        "surcharge_per_unit": 3000,
        "line_total": 56000
      },
      {
        "product_id": 2,
        "product_name": "Fillet Paha Ayam",
        "quantity": 1,
        "unit_price": 23000,
        "surcharge_per_unit": 0,
        "line_total": 23000
      }
    ],
    "total_amount": 79000
  }
}
```

### 4.2. Submit Checkout Pesanan (Regular & Subscription)

- Method: POST

- Endpoint: /orders

- Auth: Public (Guest)

Catatan Mapping DB: Backend memetakan customer_name -> customer_name_snapshot, customer_phone -> customer_phone_snapshot, delivery_address -> delivery_address_snapshot, delivery_maps_url -> delivery_maps_url_snapshot, serta membuat 1 baris payments sesuai payment_method.

#### Request Body (Contoh Subscription 7 Hari)

```json
{
  "customer_name": "Muhammad Rian",
  "customer_phone": "081234567890",
  "order_type": "subscription",
  "subscription_duration_days": 7,
  "subscription_start_date": "2026-11-12",
  "subscription_end_date": "2026-11-18",
  "payment_method": "midtrans",
  "delivery_address": "Asrama Telkom Gedung 3 No 302, Sukabirus, Bandung",
  "delivery_maps_url": "[https://maps.app.goo.gl/sample](https://maps.app.goo.gl/sample)",
  "customer_note": "Titip di satpam jika tidak ada di kamar",
  "items": [
    {
      "product_id": 1,
      "variant": "200g",
      "scheduled_date": "2026-11-12",
      "quantity": 1,
      "is_cooked": true,
      "marinade": "BBQ",
      "special_request": "Saus dipisah"
    },
    {
      "product_id": 2,
      "variant": "200g",
      "scheduled_date": "2026-11-12",
      "quantity": 1,
      "is_cooked": false,
      "marinade": "Teriyaki",
      "special_request": null
    },
    {
      "product_id": 1,
      "variant": "200g",
      "scheduled_date": "2026-11-13",
      "quantity": 2,
      "is_cooked": true,
      "marinade": "Rica-rica",
      "special_request": "Sangat pedas"
    }
  ]
}
```

#### Response Sukses (201 Created)

```json
{
  "status": "success",
  "message": "Order langganan berhasil dibuat.",
  "data": {
    "order_id": 101,
    "order_type": "subscription",
    "total_amount": 110000,
    "order_status": "pending_payment",
    "payment_method": "midtrans",
    "payment_status": "pending",
    "customer": {
      "id": 5,
      "name": "Muhammad Rian",
      "phone_number": "6281234567890"
    }
  }
}
```

### 4.3. Cek Status Ringkas Order & Pembayaran (Public Post-Checkout)

- Method: GET

- Endpoint: /orders/{order_id}/status?phone=081234567890

- Auth: Public (Wajib menyertakan query phone yang cocok dengan customer_phone_snapshot sebagai verifikasi sederhana)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "order_id": 101,
    "order_type": "subscription",
    "order_status": "confirmed",
    "payment_method": "midtrans",
    "payment_status": "paid",
    "total_amount": 110000,
    "paid_at": "2026-11-11T15:30:00Z"
  }
}
```

### 4.4. WhatsApp Paste Order Parser (Draft Preview)

- Method: POST

- Endpoint: /orders/parse-whatsapp

- Auth: Public / Sanctum (admin)

Request Body:

```json
{
  "raw_text": "Nama: Rian\nPesanan: fillet dada (1) matang bbq & udang (1) mentah\nAlamat: Asrama Telkom Gd 3\nTanggal: 12/11/2026"
}
```

#### Response Sukses (200 OK — Hanya Preview, Belum Masuk Database)

```json
{
  "status": "success",
  "data": {
    "customer_name_hint": "Rian",
    "delivery_address_hint": "Asrama Telkom Gd 3",
    "parsed_items": [
      {
        "product_id": 1,
        "product_name": "Fillet Dada Ayam",
        "quantity": 1,
        "is_cooked": true,
        "marinade": "BBQ",
        "scheduled_date": "2026-11-12"
      },
      {
        "product_id": 3,
        "product_name": "Udang Kupas Bersih",
        "quantity": 1,
        "is_cooked": false,
        "marinade": null,
        "scheduled_date": "2026-11-12"
      }
    ],
    "unrecognized_tokens": []
  }
}
```

### 4.5. Daftar Order Backoffice (Admin Only — Owner BE & FE: Silvi)

- Method: GET

- Endpoint: /admin/orders?type=subscription&status=pending_payment&phone=&page=1

- Auth: Sanctum (admin)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "current_page": 1,
    "data": [
      {
        "id": 101,
        "customer_name": "Muhammad Rian",
        "customer_phone": "6281234567890",
        "order_type": "subscription",
        "total_amount": 110000,
        "order_status": "pending_payment",
        "payment_method": "manual",
        "payment_status": "pending",
        "created_at": "2026-11-11T14:00:00Z"
      }
    ]
  }
}
```

### 4.6. Detail Order & Rincian Item Harian (Admin Only — Owner BE & FE: Silvi)

- Method: GET

- Endpoint: /admin/orders/{id}

- Auth: Sanctum (admin)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "id": 101,
    "customer_name_snapshot": "Muhammad Rian",
    "customer_phone_snapshot": "6281234567890",
    "order_type": "subscription",
    "subscription_duration_days": 7,
    "subscription_start_date": "2026-11-12",
    "subscription_end_date": "2026-11-18",
    "order_status": "confirmed",
    "total_amount": 110000,
    "delivery_address_snapshot": "Asrama Telkom Gedung 3 No 302, Sukabirus, Bandung",
    "delivery_maps_url_snapshot": "[https://maps.app.goo.gl/sample](https://maps.app.goo.gl/sample)",
    "customer_note": "Titip di satpam jika tidak ada di kamar",
    "payment": {
      "payment_method": "manual",
      "payment_status": "paid",
      "amount": 110000,
      "payment_reference": "TRANSFER-BCA-889021",
      "paid_at": "2026-11-11T15:30:00Z"
    },
    "items": [
      {
        "id": 501,
        "scheduled_date": "2026-11-12",
        "product_name_snapshot": "Fillet Dada Ayam",
        "variant_snapshot": "200g",
        "quantity": 1,
        "unit_price_snapshot": 25000,
        "is_cooked": true,
        "cooking_surcharge_per_unit_snapshot": 3000,
        "marinade": "BBQ",
        "special_request": "Saus dipisah",
        "kitchen_status": "queued",
        "delivery_id": null,
        "line_total": 28000
      }
    ]
  }
}
```

### 4.7. Update Status Siklus Order (Admin Only — Owner BE: Ahmad | FE: Silvi)

- Method: PATCH

- Endpoint: /admin/orders/{id}/status

- Auth: Sanctum (admin)

Request Body:

```json
{
  "order_status": "cancelled"
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "message": "Status order diperbarui menjadi cancelled.",
  "data": {
    "id": 101,
    "order_status": "cancelled"
  }
}
```

### 4.8. Tracker Jadwal Harian Subscription (Admin Only — Owner BE: Ahmad | FE: Rian)

- Method: GET

- Endpoint: /admin/subscriptions/{order_id}/schedule

- Auth: Sanctum (admin)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "order_id": 101,
    "customer_name": "Muhammad Rian",
    "subscription_duration_days": 7,
    "subscription_start_date": "2026-11-12",
    "subscription_end_date": "2026-11-18",
    "daily_schedule": [
      {
        "scheduled_date": "2026-11-12",
        "items": [
          {
            "order_item_id": 501,
            "product_name": "Fillet Dada Ayam",
            "quantity": 1,
            "is_cooked": true,
            "marinade": "BBQ",
            "kitchen_status": "queued"
          },
          {
            "order_item_id": 502,
            "product_name": "Fillet Paha Ayam",
            "quantity": 1,
            "is_cooked": false,
            "marinade": "Teriyaki",
            "kitchen_status": "queued"
          }
        ]
      }
    ]
  }
}
```

## 5. Modul Pembayaran (Payments)

- Owner BE: Ahmad (5.1, 5.2, & service approveManualPayment()) | Silvi (wrapper 5.3)

- Consumer FE: Rian (5.1) & Silvi (5.3)

### 5.1. Generate Midtrans Snap Token

- Method: POST

- Endpoint: /payments/midtrans/snap-token

- Auth: Public (Guest dengan Order ID)

Request Body:

```json
{
  "order_id": 101
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "snap_token": "8f3b207a-4c28-4e89-9a24-sampletoken",
    "redirect_url": "[https://app.sandbox.midtrans.com/snap/v2/vtweb/8f3b207a-sampletoken](https://app.sandbox.midtrans.com/snap/v2/vtweb/8f3b207a-sampletoken)"
  }
}
```

### 5.2. Webhook Notification Midtrans

- Method: POST

- Endpoint: /webhooks/midtrans

- Auth: Midtrans Signature Verification

Request Body:

```json
{
  "order_id": "MP-101-1700000000",
  "transaction_status": "settlement",
  "fraud_status": "accept",
  "gross_amount": "110000.00",
  "signature_key": "sample_signature_hash"
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "message": "Notification processed successfully."
}
```

### 5.3. Verifikasi Pembayaran Manual WhatsApp/Transfer (Admin Only)

- Method: PATCH

- Endpoint: /admin/payments/{order_id}/verify-manual

- Auth: Sanctum (admin)

Request Body:

```json
{
  "payment_reference": "TRANSFER-BCA-889021",
  "action": "approve"
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "message": "Pembayaran manual berhasil diverifikasi.",
  "data": {
    "order_id": 101,
    "payment_status": "paid",
    "order_status": "confirmed",
    "paid_at": "2026-11-11T15:30:00Z"
  }
}
```

## 6. Modul Kitchen Display System (KDS - Dapur)

- Owner BE: Ahmad | Consumer FE: Rian

### 6.1. Daftar Item Kerja Dapur Harian (Regular & Subscription)

- Method: GET

- Endpoint: /kitchen/items?date=2026-11-12&status=queued

- Auth: Sanctum (chef, admin)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": [
    {
      "order_item_id": 501,
      "order_id": 101,
      "order_type": "subscription",
      "product_name": "Fillet Dada Ayam",
      "variant": "200g",
      "quantity": 1,
      "is_cooked": true,
      "marinade": "BBQ",
      "special_request": "Saus dipisah",
      "kitchen_status": "queued",
      "scheduled_date": "2026-11-12"
    }
  ]
}
```

### 6.2. Update Kitchen Status Per Item

- Method: PATCH

- Endpoint: /kitchen/items/{id}/status

- Auth: Sanctum (chef, admin)

- Side Effect: Jika seluruh item aktif milik customer pada scheduled_date tersebut sudah berstatus ready dan alamat seluruh order terkait konsisten, backend otomatis membentuk/menghubungkan ke 1 record deliveries (pending).

Request Body:

```json
{
  "kitchen_status": "cooking"
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "message": "Status item dapur diperbarui menjadi cooking.",
  "data": {
    "order_item_id": 501,
    "kitchen_status": "cooking",
    "delivery_id": null
  }
}
```

## 7. Modul Pengiriman (Deliveries)

- Owner BE: Ahmad | Consumer FE: Rian (7.3 Admin Assign) & Silvi (7.1, 7.2, 7.4 Manifest Kurir)

### 7.1. Daftar Pengiriman Harian (Admin & Kurir)

- Method: GET

- Endpoint: /deliveries?date=2026-11-12&status=pending

- Auth: Sanctum (courier, admin)

- Rule: Jika role adalah courier, backend otomatis memfilter hanya pengiriman dengan courier_id milik kurir yang sedang login.

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": [
    {
      "delivery_id": 12,
      "customer_name": "Muhammad Rian",
      "customer_phone": "6281234567890",
      "delivery_date": "2026-11-12",
      "delivery_address": "Asrama Telkom Gedung 3 No 302, Sukabirus, Bandung",
      "delivery_maps_url": "[https://maps.app.goo.gl/sample](https://maps.app.goo.gl/sample)",
      "delivery_status": "pending",
      "courier_id": null,
      "courier_name": null,
      "items_count": 2
    }
  ]
}
```

### 7.2. Detail Paket Pengiriman & Daftar Item yang Dibawa Kurir

- Method: GET

- Endpoint: /deliveries/{id}

- Auth: Sanctum (courier, admin)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "delivery_id": 12,
    "customer_name": "Muhammad Rian",
    "customer_phone": "6281234567890",
    "delivery_date": "2026-11-12",
    "delivery_address": "Asrama Telkom Gedung 3 No 302, Sukabirus, Bandung",
    "delivery_maps_url": "[https://maps.app.goo.gl/sample](https://maps.app.goo.gl/sample)",
    "delivery_status": "pending",
    "delivery_note": null,
    "items": [
      {
        "order_item_id": 501,
        "order_id": 101,
        "product_name": "Fillet Dada Ayam",
        "variant": "200g",
        "quantity": 1,
        "is_cooked": true,
        "marinade": "BBQ"
      }
    ]
  }
}
```

### 7.3. Penugasan Kurir (Admin Only)

- Method: PATCH

- Endpoint: /admin/deliveries/{id}/assign-courier

- Auth: Sanctum (admin)

Request Body:

```json
{
  "courier_id": 3
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "message": "Kurir berhasil ditugaskan.",
  "data": {
    "delivery_id": 12,
    "courier_id": 3,
    "courier_name": "Ahmad Kurir"
  }
}
```

### 7.4. Update Status Pengiriman (Courier & Admin)

- Method: PATCH

- Endpoint: /deliveries/{id}/status

- Auth: Sanctum (courier, admin)

- Validation Rule: Perubahan dari pending ke delivering wajib ditolak (422) jika ada order terkait yang status pembayarannya belum paid.

Request Body:

```json
{
  "delivery_status": "delivering",
  "delivery_note": "Sedang dalam perjalanan ke Asrama"
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "message": "Status pengiriman diperbarui.",
  "data": {
    "delivery_id": 12,
    "delivery_status": "delivering",
    "delivered_at": null
  }
}
```

## 8. Modul AI Meal Suggester & Dashboard Summary

- Owner BE: Ahmad | Consumer FE: Rian

### 8.1. Rekomendasi Ide Menu Berdasarkan Bahan Dapur (OpenRouter)

- Method: POST

- Endpoint: /admin/ai/meal-suggester

- Auth: Sanctum (admin)

Request Body:

```json
{
  "available_ingredients": ["Dada Ayam 10kg", "Bumbu Rica-rica", "Katsu Powder"]
}
```

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "suggestions": [
      {
        "menu_name": "Ayam Katsu Rica-Rica Fusion",
        "description": "Katsu ayam krispi disiram bumbu rica-rica pedas manis.",
        "recommended_base_price": 27000
      }
    ]
  }
}
```

### 8.2. Ringkasan Operasional & Keuangan Dashboard (Admin Only)

- Method: GET

- Endpoint: /admin/dashboard/summary?date=2026-11-12

- Auth: Sanctum (admin)

#### Response Sukses (200 OK)

```json
{
  "status": "success",
  "data": {
    "orders": {
      "total_today": 14,
      "pending_payment": 3,
      "active_subscriptions": 9
    },
    "finance": {
      "cash_received_today": 450000,
      "pending_manual_verification": 2
    },
    "operations": {
      "kitchen_queued": 8,
      "kitchen_cooking": 4,
      "kitchen_ready": 12,
      "deliveries_pending": 5,
      "deliveries_delivering": 2,
      "deliveries_delivered": 3
    }
  }
}
```
