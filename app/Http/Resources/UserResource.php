<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // Email hanya terlihat oleh pemilik akun dan creator (data media bersifat publik,
        // jadi daftar pengguna di dalamnya tidak boleh membocorkan email).
        $viewer      = $request->user('api');
        $canSeeEmail = $viewer && ($viewer->role === User::ROLE_CREATOR || $viewer->id === $this->id);

        return [
            'id'    => $this->id,
            'name'  => $this->name,
            'email' => $this->when($canSeeEmail, fn () => $this->email),
            'role'  => $this->role,
            'media' => MediaResource::collection($this->whenLoaded('media')),
        ];
    }
}
