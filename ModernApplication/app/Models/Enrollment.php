<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Enrollment extends Model {
    protected $fillable = ['student_reg_no','course_code'];

    public function student(): BelongsTo {
        return $this->belongsTo(Student::class, 'student_reg_no', 'student_reg_no');
    }
    public function course(): BelongsTo {
        return $this->belongsTo(Course::class, 'course_code', 'course_code');
    }
    public function result(): HasOne {
        return $this->hasOne(Result::class);
    }
}
