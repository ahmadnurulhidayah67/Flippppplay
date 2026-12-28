<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;

// Creator Studio: CRUD konten. Route dibungkus auth:api + role:creator,
// dan setiap creator hanya boleh mengelola konten miliknya sendiri.
class StudioMediaController extends Controller
{
    // GET /api/studio/media  -> konten milik creator yang login
    public function index(Request $request): AnonymousResourceCollection
    {
        $media = $request->user('api')
            ->createdMedia()
            ->with(['users', 'creator'])
            ->search($request->query('title'))
            ->orderBy('title')
            ->paginate(10);

        return MediaResource::collection($media);
    }

    // POST /api/studio/media  (JSON atau form-data + file thumbnail)
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = $request->safe()->except('thumbnail');

        if ($request->hasFile('thumbnail')) {
            // disimpan di disk public -> storage/app/public/thumbnails
            $data['thumbnail_path'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        // creator_id diisi otomatis dari relasi, bukan dari input pengguna
        $media = $request->user('api')->createdMedia()->create($data);

        return (new MediaResource($media->load('creator')))->response()->setStatusCode(201);
    }

    // GET /api/studio/media/{media}
    public function show(Request $request, Media $media): MediaResource
    {
        $this->ensureOwner($request, $media);

        return new MediaResource($media->load(['users', 'creator']));
    }

    // PATCH /api/studio/media/{media}
    // Catatan: untuk upload file lewat PATCH, kirim POST dengan field _method=PATCH (form-data).
    public function update(StoreMediaRequest $request, Media $media): MediaResource
    {
        $this->ensureOwner($request, $media);

        $data = $request->safe()->except('thumbnail');

        if ($request->hasFile('thumbnail')) {
            if ($media->thumbnail_path) {
                Storage::disk('public')->delete($media->thumbnail_path);
            }
            $data['thumbnail_path'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media->update($data);

        return new MediaResource($media->load('creator'));
    }

    // DELETE /api/studio/media/{media}
    public function destroy(Request $request, Media $media): JsonResponse
    {
        $this->ensureOwner($request, $media);

        if ($media->thumbnail_path) {
            Storage::disk('public')->delete($media->thumbnail_path);
        }
        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus']);
    }

    private function ensureOwner(Request $request, Media $media): void
    {
        abort_unless(
            (int) $media->creator_id === (int) $request->user('api')->id,
            403,
            'Konten ini bukan milik Anda'
        );
    }
}
