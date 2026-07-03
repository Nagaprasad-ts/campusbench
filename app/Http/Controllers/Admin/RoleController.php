<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    private const SYSTEM_ROLES = ['super_admin', 'admin', 'editor'];

    public function index(): Response
    {
        $roles = Role::withCount(['permissions', 'users'])->orderBy('name')->get();

        return Inertia::render('admin/roles/index', [
            'roles' => $roles->map(fn ($role) => [
                'id' => $role->id,
                'name' => $role->name,
                'guard_name' => $role->guard_name,
                'permissions_count' => $role->permissions_count,
                'users_count' => $role->users_count,
                'is_system' => in_array($role->name, self::SYSTEM_ROLES),
                'updated_at' => $role->updated_at,
            ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/roles/edit', [
            'role' => null,
            'permissionGroups' => $this->permissionGroups(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:roles,name', 'regex:/^[a-z0-9_]+$/'],
            'permissions' => ['array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        $role = Role::create(['name' => $validated['name'], 'guard_name' => 'web']);
        $role->syncPermissions($validated['permissions'] ?? []);

        return redirect()->route('admin.roles.index')->with('success', "Role \"{$role->name}\" created.");
    }

    public function edit(Role $role): Response
    {
        return Inertia::render('admin/roles/edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'guard_name' => $role->guard_name,
                'permissions' => $role->permissions->pluck('name'),
                'is_system' => in_array($role->name, self::SYSTEM_ROLES),
                'is_locked' => $role->name === 'super_admin',
            ],
            'permissionGroups' => $this->permissionGroups(),
        ]);
    }

    public function update(Request $request, Role $role): RedirectResponse
    {
        if ($role->name === 'super_admin') {
            return back()->with('error', 'The super_admin role cannot be modified.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9_]+$/', "unique:roles,name,{$role->id}"],
            'permissions' => ['array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        $role->update(['name' => $validated['name']]);
        $role->syncPermissions($validated['permissions'] ?? []);

        return back()->with('success', 'Role saved.');
    }

    public function destroy(Role $role): RedirectResponse
    {
        if (in_array($role->name, self::SYSTEM_ROLES)) {
            return back()->with('error', "The \"{$role->name}\" role is a system role and cannot be deleted.");
        }

        $role->delete();

        return redirect()->route('admin.roles.index')->with('success', "Role \"{$role->name}\" deleted.");
    }

    /** @return array<int, array<string, mixed>> */
    private function permissionGroups(): array
    {
        return Permission::orderBy('name')
            ->get()
            ->groupBy(function ($permission) {
                foreach (RolePermissionSeeder::$permissions as $group => $perms) {
                    if (isset($perms[$permission->name])) {
                        return $group;
                    }
                }

                return 'Other';
            })
            ->map(fn ($perms, $group) => [
                'group' => $group,
                'permissions' => $perms->map(fn ($p) => [
                    'name' => $p->name,
                    'label' => RolePermissionSeeder::$permissions[$group][$p->name] ?? $p->name,
                ])->values(),
            ])
            ->values()
            ->toArray();
    }
}
