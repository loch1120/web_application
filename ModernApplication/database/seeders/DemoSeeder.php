<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\{Course, Student, Enrollment, Result, User};

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        // 1) Master data (idempotent)
        Course::upsert([
            ['course_code' => 'CS101', 'title' => 'Intro to CS',   'credits' => 3],
            ['course_code' => 'MA101', 'title' => 'Calculus I',    'credits' => 4],
            ['course_code' => 'SE201', 'title' => 'Software Eng',  'credits' => 3],
        ], ['course_code'], ['title','credits']);

        Student::upsert([
            ['student_reg_no' => '2023-ABC-001', 'name' => 'Alice', 'email' => 'alice@example.com'],
            ['student_reg_no' => '2023-ABC-002', 'name' => 'Bob',   'email' => 'bob@example.com'],
            ['student_reg_no' => '2023-ABC-003', 'name' => 'Chai',  'email' => 'chai@example.com'],
        ], ['student_reg_no'], ['name','email']);

        // 2) Enrollments (string keys per your schema)
        $pairs = [
            ['student_reg_no' => '2023-ABC-001', 'course_code' => 'CS101'],
            ['student_reg_no' => '2023-ABC-001', 'course_code' => 'MA101'],
            ['student_reg_no' => '2023-ABC-002', 'course_code' => 'CS101'],
            ['student_reg_no' => '2023-ABC-003', 'course_code' => 'SE201'],
        ];

        foreach ($pairs as $p) {
            $enrollment = Enrollment::firstOrCreate($p);

            // 3) Optional results for a couple of enrollments
            if (in_array($p['course_code'], ['CS101','MA101'], true)) {
                $marks = $p['course_code'] === 'CS101' ? 86.5 : 74.0;
                $grade = $this->gradeFromMarks($marks);

                Result::updateOrCreate(
                    ['enrollment_id' => $enrollment->id],
                    ['marks' => $marks, 'grade' => $grade]
                );
            }
        }

        // 4) Create login users for each student (role=student)
        //    Temp password = "password123" (change via reset flow later)
        $allStudents = Student::whereIn('student_reg_no', [
            '2023-ABC-001','2023-ABC-002','2023-ABC-003'
        ])->get();

        foreach ($allStudents as $s) {
            User::updateOrCreate(
                ['email' => $s->email],
                [
                    'name'       => $s->name,
                    'password'   => Hash::make('password123'),
                    'role'       => 'student',
                    'student_id' => $s->id,
                ]
            );
        }


        
        // Note: Admin user is seeded by AdminUserSeeder separately.
    }

    private function gradeFromMarks(float $m): string
    {
        return $m >= 85 ? 'A'
            : ($m >= 70 ? 'B'
            : ($m >= 55 ? 'C'
            : ($m >= 40 ? 'D' : 'F')));
    }
}
