<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    /**
     * All permissions grouped by section.
     *
     * @var array<string, array<string, string>>
     */
    public static array $permissions = [
        'Pages' => [
            'pages.view' => 'View pages',
            'pages.create' => 'Create pages',
            'pages.edit' => 'Edit pages',
            'pages.delete' => 'Delete pages',
            'pages.publish' => 'Publish / unpublish pages',
        ],
        'Media' => [
            'media.view' => 'View media library',
            'media.upload' => 'Upload media',
            'media.delete' => 'Delete media',
        ],
        'Menus & Layout' => [
            'menus.manage' => 'Manage menus',
            'layout.manage' => 'Manage global layout',
        ],
        'Users' => [
            'users.manage' => 'Manage users',
        ],
        'Roles' => [
            'roles.manage' => 'Manage roles & permissions',
        ],
    ];

    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Create all permissions
        $allPermissions = collect(self::$permissions)->flatMap(fn ($perms) => $perms)->keys();
        foreach ($allPermissions as $name) {
            Permission::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
        }

        // super_admin: everything
        $superAdmin = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $superAdmin->syncPermissions(Permission::all());

        // admin: everything
        $admin = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $admin->syncPermissions(Permission::all());

        // editor: pages + media (no delete/publish), no admin areas
        $editor = Role::firstOrCreate(['name' => 'editor', 'guard_name' => 'web']);
        $editor->syncPermissions(Permission::whereIn('name', [
            'pages.view', 'pages.create', 'pages.edit',
            'media.view', 'media.upload',
        ])->get());

        // Assign Spatie roles to existing users based on the `role` column
        User::all()->each(function (User $user): void {
            if ($user->roles->isEmpty()) {
                $roleName = in_array($user->role, ['super_admin', 'admin', 'editor']) ? $user->role : 'editor';
                $user->assignRole($roleName);
            }
        });
    }
}
