<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<User> */
class UserFactory extends Factory
{
    public function definition(): array
    {
        return ['email' => fake()->unique()->safeEmail(), 'password' => 'rahasia123'];
    }

    public function peran(string $peran): static
    {
        return $this->state(['peran' => $peran]);
    }
}
