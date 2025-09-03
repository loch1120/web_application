<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            // role column (non-null) defaults to 'admin' for new + existing rows
            $t->enum('role', ['admin', 'student'])->default('admin');

            // nullable FK to students.id (will allow admin users without a student)
            $t->foreignId('student_id')->nullable()->constrained()->nullOnDelete();
            // ^ 'constrained()' infers table 'students' from 'student_id'
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->dropConstrainedForeignId('student_id'); // drops FK + column
            $t->dropColumn('role');
        });
    }
};
