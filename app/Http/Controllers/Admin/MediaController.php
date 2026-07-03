<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\MediaFolder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    /**
     * Return the media library — Inertia page for browser visits, JSON for fetch requests.
     * Supports ?folder_id= query param to scope to a specific folder (null = root).
     */
    public function index(Request $request): Response|JsonResponse
    {
        $folderId = $request->input('folder_id') ?: null;

        $media = Media::latest()
            ->where('folder_id', $folderId)
            ->paginate(40);

        $folders = MediaFolder::withCount('media')
            ->orderBy('name')
            ->get();

        $currentFolder = $folderId ? MediaFolder::find($folderId) : null;

        if ($request->wantsJson()) {
            return response()->json([
                'media' => $media,
                'folders' => $folders,
                'currentFolder' => $currentFolder,
            ]);
        }

        return Inertia::render('admin/media/index', [
            'media' => $media,
            'folders' => $folders,
            'currentFolder' => $currentFolder,
        ]);
    }

    /**
     * Upload a new media file, preserving the original filename.
     * Accepts optional folder_id to place the file in a folder.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimetypes:image/jpeg,image/jpg,image/png,image/gif,image/bmp,image/webp,image/svg+xml,image/avif,image/heic,image/heif,image/x-png', 'max:10240'],
            'alt' => ['nullable', 'string', 'max:255'],
            'folder_id' => ['nullable', 'integer', 'exists:media_folders,id'],
        ]);

        $file = $request->file('file');
        $originalName = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension();
        $baseName = Str::slug(pathinfo($originalName, PATHINFO_FILENAME));

        // Build a unique filename without changing the original name
        $filename = $baseName.'.'.$extension;
        $path = 'media/'.$filename;
        $counter = 1;

        while (Storage::disk('public')->exists($path)) {
            $filename = $baseName.'-'.$counter.'.'.$extension;
            $path = 'media/'.$filename;
            $counter++;
        }

        Storage::disk('public')->putFileAs('media', $file, $filename);

        /** @var Media $media */
        $media = Media::create([
            'filename' => $filename,
            'original_name' => $originalName,
            'path' => $path,
            'disk' => 'public',
            'mime_type' => $file->getMimeType() ?? 'image/jpeg',
            'size' => $file->getSize(),
            'alt' => $request->input('alt'),
            'uploaded_by' => auth()->id(),
            'folder_id' => $request->input('folder_id'),
        ]);

        return response()->json($media->fresh());
    }

    /**
     * Update alt text (and optionally original_name) for a media item.
     */
    public function update(Request $request, Media $media): JsonResponse
    {
        $request->validate([
            'alt' => ['nullable', 'string', 'max:255'],
            'original_name' => ['nullable', 'string', 'max:255'],
            'folder_id' => ['nullable', 'integer', 'exists:media_folders,id'],
        ]);

        $media->update($request->only('alt', 'original_name', 'folder_id'));

        return response()->json($media->fresh());
    }

    /**
     * Move multiple media items to a folder (or root).
     */
    public function bulkMove(Request $request): JsonResponse
    {
        $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer', 'exists:media,id'],
            'folder_id' => ['nullable', 'integer', 'exists:media_folders,id'],
        ]);

        Media::whereIn('id', $request->input('ids'))->update([
            'folder_id' => $request->input('folder_id'),
        ]);

        return response()->json(['success' => true]);
    }

    /**
     * Delete a media item and its underlying file.
     */
    public function destroy(Media $media): JsonResponse
    {
        Storage::disk($media->disk)->delete($media->path);
        $media->delete();

        return response()->json(['success' => true]);
    }
}
