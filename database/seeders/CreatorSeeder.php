<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::firstOrNew(['email' => 'creator@flipplay.test']);

        $creator->forceFill([
            'name'     => 'FlipPlay Creator',
            'password' => 'password123',
            'role'     => User::ROLE_CREATOR,
        ])->save();
    }
}
