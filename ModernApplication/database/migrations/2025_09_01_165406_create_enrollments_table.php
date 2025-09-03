<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Schema::create('enrollments', function (Blueprint $table) {
        //     $table->id();
        //     $table->foreignId('student_id')->constrained()->cascadeOnDelete();
        //     $table->foreignId('course_id')->constrained()->cascadeOnDelete();
        //     $table->string(['student_id','course_id']);
        //     $table->timestamps();
        // });

        Schema::create('enrollments', function (Blueprint $t) {
            $t->id();
            $t->string('student_reg_no'); 
            $t->string('course_code');    

            $t->index('student_reg_no');
            $t->index('course_code');
            $t->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('enrollments');
    }
};
