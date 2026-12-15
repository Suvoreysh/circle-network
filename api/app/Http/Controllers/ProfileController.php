<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    /** Public profile fields only. */
    public function show(Request $request, User $user)
    {
        return $user->only('id', 'name', 'headline', 'status', 'city', 'bio', 'skills', 'avatar_url') + [
            'followers' => $user->followers()->count(),
            'following' => $user->following()->count(),
            'followed' => $request->user()->following()->whereKey($user->id)->exists(),
        ];
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'headline' => 'nullable|string|max:120',
            'status' => 'nullable|string|max:100',
            'city' => 'nullable|string|max:80',
            'bio' => 'nullable|string|max:500',
            'skills' => 'nullable|string|max:300',
            'avatar' => 'nullable|image|max:2048',
        ]);
        $user = $request->user();

        if ($request->hasFile('avatar')) {
            if ($user->avatar_path) {
                Storage::disk('public')->delete($user->avatar_path);
            }
            $user->avatar_path = $request->file('avatar')->store('avatars', 'public');
        }
        unset($data['avatar']);
        $user->fill($data)->save();

        return $this->show($request, $user);
    }
}
