<?php

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);

    $this->admin = User::factory()->create(['role' => 'admin']);
    $this->admin->assignRole('admin');

    $this->editor = User::factory()->create(['role' => 'editor']);
    $this->editor->assignRole('editor');
});

it('allows admins to view users list', function () {
    $this->actingAs($this->admin)
        ->get('/admin/users')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/users/index')->has('users'));
});

it('denies editors access to users list', function () {
    $this->actingAs($this->editor)
        ->get('/admin/users')
        ->assertForbidden();
});

it('allows admins to create a user', function () {
    $this->actingAs($this->admin)
        ->post('/admin/users', [
            'name' => 'New User',
            'email' => 'newuser@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'editor',
        ])
        ->assertRedirect();

    expect(User::where('email', 'newuser@example.com')->exists())->toBeTrue();
});

it('allows admins to update a user role', function () {
    $user = User::factory()->create(['role' => 'editor']);
    $user->assignRole('editor');

    $this->actingAs($this->admin)
        ->patch("/admin/users/{$user->id}", [
            'name' => $user->name,
            'email' => $user->email,
            'role' => 'admin',
            'password' => '',
            'password_confirmation' => '',
        ])
        ->assertRedirect();

    expect($user->fresh()->role)->toBe('admin');
});

it('allows admins to delete a user', function () {
    $user = User::factory()->create(['role' => 'editor']);
    $user->assignRole('editor');

    $this->actingAs($this->admin)
        ->delete("/admin/users/{$user->id}")
        ->assertRedirect();

    expect(User::find($user->id))->toBeNull();
});

it('prevents admin from deleting themselves', function () {
    $this->actingAs($this->admin)
        ->delete("/admin/users/{$this->admin->id}")
        ->assertRedirect();

    expect(User::find($this->admin->id))->not->toBeNull();
});
