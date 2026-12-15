<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** The only post fields the client is allowed to see. */
class PostResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'body' => $this->body,
            'media' => $this->media($this->resource),
            'location' => $this->location,
            'mine' => $this->user_id === $request->user()->id,
            'created_at' => $this->created_at,
            'author' => $this->person($this->author),
            'likes' => $this->likers_count,
            'liked' => (bool) $this->liked,
            'comments' => $this->comments->map(fn ($c) => [
                'id' => $c->id,
                'body' => $c->body,
                'author' => $this->person($c->author),
            ]),
            'original' => $this->original ? [
                'body' => $this->original->body,
                'media' => $this->media($this->original),
                'author' => $this->person($this->original->author),
            ] : null,
        ];
    }

    /** Relative URL, served through the storage link */
    private function media($post): ?array
    {
        return $post->media_path
            ? ['type' => $post->media_type, 'url' => '/storage/'.$post->media_path]
            : null;
    }

    /** Public profile fields (never the email). */
    private function person($user): array
    {
        return $user->only('id', 'name', 'headline', 'avatar_url');
    }
}
