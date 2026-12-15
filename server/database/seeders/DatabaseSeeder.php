<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::create([
            'name' => 'Asha Sen',
            'headline' => 'Product designer',
            'email' => 'demo@circle.test',
            'password' => 'password123',
        ]);

        $user->posts()->create(['body' => 'We shipped our new onboarding today. Fewer steps, clearer words.']);
    }
}
