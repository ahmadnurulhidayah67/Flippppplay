<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'title'          => $this->title,
            'type'           => $this->type,
            'genre'          => $this->genre,
            'score'          => $this->score,
            'episodes'       => $this->episodes,
            'vibe'           => $this->vibe,
            'thumbnail_path' => $this->thumbnail_path,
            // URL publik file (butuh: php artisan storage:link)
            'thumbnail_url'  => $this->thumbnail_path
                ? Storage::disk('public')->url($this->thumbnail_path)
                : null,
            // relasi hanya tampil jika sudah di-load (eager loading)
            'creator'        => UserResource::make($this->whenLoaded('creator')),
            'users'          => UserResource::collection($this->whenLoaded('users')),
        ];
    }
}
