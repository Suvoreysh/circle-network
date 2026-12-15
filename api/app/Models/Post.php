<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    protected $fillable = ['body', 'shared_post_id', 'media_path', 'media_type', 'location', 'is_story'];

    public function author()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function original()
    {
        return $this->belongsTo(Post::class, 'shared_post_id');
    }

    public function likers()
    {
        return $this->belongsToMany(User::class, 'likes');
    }

    public function comments()
    {
        return $this->hasMany(Comment::class)->oldest('id');
    }

    /** Loads everything a feed card needs, avoiding N+1 queries. */
    public function scopeForFeed(Builder $query, int $viewerId): void
    {
        $query->with(['author', 'original.author', 'comments.author'])
            ->withCount('likers')
            ->withExists(['likers as liked' => fn ($q) => $q->where('users.id', $viewerId)]);
    }
}
