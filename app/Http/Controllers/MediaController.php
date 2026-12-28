<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MediaController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $media = Media::with(['users', 'creator'])
            ->search($request->query('title'))
            ->when($request->query('type'), fn ($q, $type) => $q->where('type', $type))
            ->orderBy('title')
            ->paginate(10);

        return MediaResource::collection($media);
    }

    public function show(Media $media): MediaResource
    {
        return new MediaResource($media->load(['users', 'creator']));
    }
}
