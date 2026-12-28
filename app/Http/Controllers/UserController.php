<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddToCollectionRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return UserResource::collection(User::withCount('media')->paginate(10));
    }

    public function show(User $user): UserResource
    {
        return new UserResource($user->load('media'));
    }

    public function collection(Request $request, User $user): AnonymousResourceCollection|JsonResponse
    {
        $viewer = $request->user('api');

        if ($viewer->id !== $user->id && ! $viewer->isCreator()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return MediaResource::collection($user->media()->orderBy('title')->paginate(10));
    }

    public function addToCollection(AddToCollectionRequest $request, User $user): JsonResponse
    {
        if ($request->user('api')->id !== $user->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return DB::transaction(function () use ($request, $user) {
            User::whereKey($user->id)->lockForUpdate()->firstOrFail();

            $mediaId = $request->validated('media_id');

            if ($user->media()->wherePivot('media_id', $mediaId)->exists()) {
                return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
            }

            $user->media()->attach($mediaId);

            return response()->json([
                'message' => 'Media berhasil ditambahkan ke koleksi',
                'data'    => (new MediaResource(Media::findOrFail($mediaId)))->resolve(),
            ], 201);
        });
    }

    public function removeFromCollection(Request $request, User $user, Media $media): JsonResponse
    {
        if ($request->user('api')->id !== $user->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        if ($user->media()->detach($media->id) === 0) {
            return response()->json(['message' => 'Media tidak ada di koleksi'], 404);
        }

        return response()->json(['message' => 'Media berhasil dihapus dari koleksi']);
    }
}
