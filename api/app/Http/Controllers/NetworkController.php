<?php

namespace App\Http\Controllers;

use App\Models\{Post, User};
use Illuminate\Http\Request;

/** Following, people search and trending tags. */
class NetworkController extends Controller
{
    public function discover(Request $request)
    {
        $me = $request->user();
        $q = $request->query('q');

        // Search shows everyone who matches; otherwise suggest people not yet followed
        $people = User::whereKeyNot($me->id)
            ->when($q, fn ($query) => $query->where('name', 'like', "%{$q}%"))
            ->when(! $q, fn ($query) => $query->whereNotIn('id', $me->following()->pluck('users.id')))
            ->limit(5)->get()
            ->map(fn ($u) => $u->only('id', 'name', 'headline', 'avatar_url'));

        // Hashtags counted from the latest posts
        $tags = Post::latest('id')->limit(200)->pluck('body')
            ->flatMap(function ($body) {
                preg_match_all('/#\w+/u', $body, $found);

                return array_unique($found[0]);
            })
            ->countBy()->sortDesc()->take(5);

        return ['people' => $people, 'tags' => $tags];
    }

    public function follow(Request $request, User $user)
    {
        abort_if($user->id === $request->user()->id, 422, 'You cannot follow yourself.');
        $request->user()->following()->toggle($user->id);

        return response()->noContent();
    }
}
