<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MediaFolder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MediaFolderController extends Controller
{
    /**
     * Create a new folder.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        $folder = MediaFolder::create([
            'name' => $request->input('name'),
            'created_by' => auth()->id(),
        ]);

        return response()->json(array_merge($folder->toArray(), ['media_count' => 0]));
    }

    /**
     * Rename a folder.
     */
    public function update(Request $request, MediaFolder $mediaFolder): JsonResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        $mediaFolder->update(['name' => $request->input('name')]);

        return response()->json($mediaFolder->fresh());
    }

    /**
     * Delete a folder, moving its media back to root (no data loss).
     */
    public function destroy(MediaFolder $mediaFolder): JsonResponse
    {
        // Move all media in this folder to root before deleting
        $mediaFolder->media()->update(['folder_id' => null]);
        $mediaFolder->delete();

        return response()->json(['success' => true]);
    }
}
