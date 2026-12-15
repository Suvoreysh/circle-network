<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->string('avatar_path')->nullable();
            $t->string('status', 100)->nullable();
            $t->string('city', 80)->nullable();
            $t->string('bio', 500)->nullable();
        });
        Schema::table('posts', function (Blueprint $t) {
            $t->string('location', 120)->nullable();
            $t->boolean('is_story')->default(false)->index();
        });
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['avatar_path', 'status', 'city', 'bio']));
        Schema::table('posts', fn (Blueprint $t) => $t->dropColumn(['location', 'is_story']));
    }
};
