<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Student;
use Illuminate\Support\Facades\Hash;

class StudentUserSeeder extends Seeder
{
    public function run(): void
    {
        $students = [
            'alice@example.com',
            'bob@example.com',
            'chai@example.com',
        ];

        foreach ($students as $email) {
            $studentId = Student::where('email', $email)->value('id');

            // If the Student row is missing, skip safely
            if (!$studentId) {
                continue;
            }

            User::updateOrCreate(
                ['email' => $email],
                [
                    // password for demo
                    'password'   => Hash::make('password'),
                    'role'       => 'student',
                    'student_id' => $studentId,
                    'name'       => ucfirst(strtok($email, '@')),
                ]
            );
        }
    }
}
