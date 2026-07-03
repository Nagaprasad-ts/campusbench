<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // PostgreSQL: drop the enum constraint and re-add as varchar so custom role names work
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE users ALTER COLUMN role TYPE VARCHAR(255)');
        } else {
            // SQLite / other: rename + recreate (SQLite doesn't support ALTER COLUMN)
            Schema::table('users', function (Blueprint $table) {
                $table->string('role_new')->default('admin')->after('password');
            });
            DB::statement('UPDATE users SET role_new = role');
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('role');
            });
            Schema::table('users', function (Blueprint $table) {
                $table->renameColumn('role_new', 'role');
            });
        }
    }

    public function down(): void
    {
        // Cannot safely revert to enum without data loss risk; no-op
    }
};
