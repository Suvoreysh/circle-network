<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/** Sample people. Safe to run more than once. */
class PeopleSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Rohan Sharma' => 'Frontend engineer', 'Priya Nair' => 'UX researcher', 'Ankit Verma' => 'Tech lead'] as $name => $headline) {
            User::firstOrCreate(
                ['email' => strtolower(strtok($name, ' ')).'@circle.test'],
                ['name' => $name, 'headline' => $headline, 'password' => 'password123']
            );
        }
    }
}
