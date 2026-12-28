<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    public const ROLE_USER    = 'user';
    public const ROLE_CREATOR = 'creator';

    // 'role' SENGAJA tidak masuk $fillable agar tidak bisa diisi dari request register.
    protected $fillable = ['name', 'email', 'password'];

    protected $hidden = ['password', 'remember_token'];

    // Nilai default role di level model (selaras dengan default kolom di migration)
    protected $attributes = [
        'role' => self::ROLE_USER,
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
        ];
    }

    // Koleksi media milik pengguna (many-to-many)
    public function media(): BelongsToMany
    {
        return $this->belongsToMany(Media::class)->withTimestamps();
    }

    // Konten yang dibuat creator di Creator Studio
    public function createdMedia(): HasMany
    {
        return $this->hasMany(Media::class, 'creator_id');
    }

    public function isCreator(): bool
    {
        return $this->role === self::ROLE_CREATOR;
    }

    // ---- JWTSubject ----
    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return ['role' => $this->role];
    }
}
