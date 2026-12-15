<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/** Registration, login and logout using Sanctum tokens. */
class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:80',
            'headline' => 'nullable|string|max:120',
            'email' => 'required|email|unique:users',
            'password' => 'required|string|min:8',
        ]);

        // The password is hashed by the model cast
        return $this->session(User::create($data), 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate(['email' => 'required|email', 'password' => 'required']);
        $user = User::where('email', $data['email'])->first();

        // One message for both cases, so emails cannot be probed here
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'Email or password is incorrect.']);
        }

        return $this->session($user);
    }

    public function me(Request $request)
    {
        return $request->user();
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }

    /** Shared response shape for login and register. */
    private function session(User $user, int $status = 200)
    {
        return response()->json(['user' => $user, 'token' => $user->createToken('web')->plainTextToken], $status);
    }
}
