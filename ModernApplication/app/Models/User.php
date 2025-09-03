<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable; // add HasApiTokens
    protected $fillable = [
        'name', 'email', 'password',
        'role', 'student_id',
    ];

    protected $hidden = ['password', 'remember_token'];

    public function student()
    {
        return $this->belongsTo(\App\Models\Student::class);
    }
}

  
