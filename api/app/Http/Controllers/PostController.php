<?php

namespace App\Http\Controllers;

use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/** Feed, publishing and reactions. */
class PostController extends Controller
{
    public function index(Request $request)
    {
        return PostResource::collection(
            Post::forFeed($request->user()->id)
                ->where('is_story', false)
                ->when($request->query('user'), fn ($q, $id) => $q->where('user_id', $id))
                ->when($request->query('q'), fn ($q, $term) => $q->where('body', 'like', "%{$term}%"))
                ->latest('id')->cursorPaginate(10)
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'body' => 'nullable|required_without:file|string|max:3000',
            'location' => 'nullable|string|max:120',
            'is_story' => 'nullable|boolean',
            'file' => 'nullable|required_if:is_story,1|file|mimes:jpg,jpeg,png,webp,mp4,webm,pdf|max:20480', // 20 MB
        ]);

        $data = [
            'body' => $request->input('body') ?? '',
            'location' => $request->input('location'),
            'is_story' => $request->boolean('is_story'),
        ];

        if ($file = $request->file('file')) {
            $mime = $file->getMimeType();
            $data['media_type'] = str_starts_with($mime, 'image/') ? 'image'
                : (str_starts_with($mime, 'video/') ? 'video' : 'pdf');
            // Random file name, saved in storage/app/public/posts
            $data['media_path'] = $file->store('posts', 'public');
        }

        $post = $request->user()->posts()->create($data);

        return $this->fresh($request, $post->id);
    }

    /** Stories live for 24 hours; expired ones are removed to free space. */
    public function stories(Request $request)
    {
        foreach (Post::where('is_story', true)->where('created_at', '<', now()->subDay())->get() as $old) {
            Storage::disk('public')->delete($old->media_path);
            $old->delete();
        }

        return PostResource::collection(
            Post::forFeed($request->user()->id)->where('is_story', true)->latest('id')->limit(30)->get()
        );
    }

    public function update(Request $request, Post $post)
    {
        $this->ownerOnly($request, $post);
        $data = $request->validate(['body' => 'required|string|max:3000']);
        $post->update($data);

        return $this->fresh($request, $post->id);
    }

    /** Removes the post and frees the disk space used by its file. */
    public function destroy(Request $request, Post $post)
    {
        $this->ownerOnly($request, $post);

        if ($post->media_path) {
            Storage::disk('public')->delete($post->media_path);
        }
        $post->delete();

        return response()->noContent();
    }

    private function ownerOnly(Request $request, Post $post): void
    {
        abort_unless($post->user_id === $request->user()->id, 403, 'This is not your post.');
    }

    /** Likes the post, or removes the like if it already exists. */
    public function like(Request $request, Post $post)
    {
        $post->likers()->toggle($request->user()->id);

        return $this->fresh($request, $post->id);
    }

    public function comment(Request $request, Post $post)
    {
        $data = $request->validate(['body' => 'required|string|max:1000']);
        $post->comments()->create($data + ['user_id' => $request->user()->id]);

        return $this->fresh($request, $post->id);
    }

    /** Reposts to your own feed, always pointing at the original. */
    public function share(Request $request, Post $post)
    {
        $data = $request->validate(['body' => 'nullable|string|max:3000']);
        $copy = $request->user()->posts()->create([
            'body' => $data['body'] ?? '',
            'shared_post_id' => $post->shared_post_id ?? $post->id,
        ]);

        return $this->fresh($request, $copy->id);
    }

    /** Reloads one post with all counts and relations. */
    private function fresh(Request $request, int $id)
    {
        return new PostResource(Post::forFeed($request->user()->id)->findOrFail($id));
    }
}
