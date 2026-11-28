<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class StaffSeeder extends Seeder
{
    public function run(): void
    {
        $staffs = [
            [
                'name' => 'Admin Utama',
                'email' => 'admin@prepmaster.com',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'is_active' => true,
            ],
            [
                'name' => 'Chef Dapur',
                'email' => 'chef@prepmaster.com',
                'password' => Hash::make('password123'),
                'role' => 'chef',
                'is_active' => true,
            ],
            [
                'name' => 'Ahmad Kurir',
                'email' => 'courier@prepmaster.com',
                'password' => Hash::make('password123'),
                'role' => 'courier',
                'is_active' => true,
            ],
            [
                'name' => 'Staf Nonaktif',
                'email' => 'inactive@prepmaster.com',
                'password' => Hash::make('password123'),
                'role' => 'courier',
                'is_active' => false,
            ],
        ];

        foreach ($staffs as $staff) {
            User::updateOrCreate(['email' => $staff['email']], $staff);
        }
    }
}
