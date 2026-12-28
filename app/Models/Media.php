<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    use HasFactory;

    protected $table = 'media';

    // creator_id sengaja tidak di-fillable: diisi dari pengguna yang login, bukan dari request.
    protected $fillable = ['title', 'type', 'genre', 'score', 'episodes', 'vibe', 'thumbnail_path'];

    protected $casts = [
        'score'    => 'float',
        'episodes' => 'integer',
    ];

    // Many-to-many: satu media bisa ada di koleksi banyak pengguna
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }

    // Creator pemilik konten
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'creator_id');
    }

    // Query scope: pencarian berdasarkan judul
    public function scopeSearch(Builder $query, ?string $title): Builder
    {
        return $title ? $query->where('title', 'like', "%{$title}%") : $query;
    }
}
