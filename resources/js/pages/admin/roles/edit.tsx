import { Head, Link, router, useForm } from '@inertiajs/react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type Permission = { name: string; label: string };
type PermissionGroup = { group: string; permissions: Permission[] };
type RoleData = {
    id: number;
    name: string;
    guard_name: string;
    permissions: string[];
    is_system: boolean;
    is_locked: boolean;
} | null;

type Props = {
    role: RoleData;
    permissionGroups: PermissionGroup[];
};

export default function RoleEdit({ role, permissionGroups }: Props) {
    const isCreate = role === null;
    const isLocked = role?.is_locked ?? false;

    const allPermNames = permissionGroups.flatMap((g) => g.permissions.map((p) => p.name));

    const form = useForm({
        name: role?.name ?? '',
        permissions: role?.permissions ?? [] as string[],
    });

    const checkedSet = new Set(form.data.permissions);

    const allSelected = allPermNames.every((p) => checkedSet.has(p));

    const toggleSelectAll = () => {
        if (allSelected) {
            form.setData('permissions', []);
        } else {
            form.setData('permissions', allPermNames);
        }
    };

    const toggleGroup = (group: PermissionGroup) => {
        const groupNames = group.permissions.map((p) => p.name);
        const allGroupChecked = groupNames.every((n) => checkedSet.has(n));
        const next = new Set(checkedSet);
        if (allGroupChecked) {
            groupNames.forEach((n) => next.delete(n));
        } else {
            groupNames.forEach((n) => next.add(n));
        }
        form.setData('permissions', [...next]);
    };

    const togglePerm = (name: string) => {
        const next = new Set(checkedSet);
        if (next.has(name)) { next.delete(name); } else { next.add(name); }
        form.setData('permissions', [...next]);
    };

    const handleSubmit = () => {
        if (isCreate) {
            form.post('/admin/roles');
        } else {
            form.patch(`/admin/roles/${role!.id}`);
        }
    };

    // Delete
    const [showDelete, setShowDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const handleDelete = () => {
        if (!role) return;
        setDeleting(true);
        router.delete(`/admin/roles/${role.id}`, {
            onFinish: () => setDeleting(false),
        });
    };

    // Collapsible groups
    const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
    const toggleCollapse = (group: string) => {
        setCollapsed((prev) => {
            const next = new Set(prev);
            if (next.has(group)) { next.delete(group); } else { next.add(group); }
            return next;
        });
    };

    return (
        <>
            <Head title={isCreate ? 'New Role' : `Edit Role — ${role?.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground">
                            <Link href="/admin/roles" className="hover:underline">Roles</Link>
                            <span className="mx-1.5 text-muted-foreground/50">›</span>
                            {isCreate ? 'Create' : 'Edit'}
                        </p>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            {isCreate ? 'New Role' : 'Edit Role'}
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        {!isCreate && !role?.is_system && (
                            <Button
                                variant="destructive"
                                onClick={() => setShowDelete(true)}
                            >
                                <Trash2 className="mr-1.5 h-4 w-4" />
                                Delete
                            </Button>
                        )}
                        <Button
                            className="bg-brand text-white hover:bg-brand/90"
                            onClick={handleSubmit}
                            disabled={form.processing || isLocked}
                        >
                            {form.processing ? 'Saving…' : isCreate ? 'Create Role' : 'Save changes'}
                        </Button>
                    </div>
                </div>

                {form.errors.name && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                        {form.errors.name}
                    </div>
                )}

                {/* Name + guard + select all */}
                <div className="rounded-xl border border-border bg-white p-5 shadow-xs">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <Label htmlFor="role-name" className="text-xs font-semibold">
                                Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="role-name"
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
                                placeholder="e.g. content_manager"
                                disabled={isLocked || role?.is_system}
                                className="mt-1 font-mono"
                            />
                        </div>
                        <div>
                            <Label className="text-xs font-semibold">Guard Name</Label>
                            <Input value="web" disabled className="mt-1 bg-muted/40 text-muted-foreground" />
                        </div>
                        {/* Select all toggle */}
                        <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
                            <button
                                type="button"
                                onClick={!isLocked ? toggleSelectAll : undefined}
                                className={cn(
                                    'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 focus:outline-none',
                                    allSelected ? 'bg-accent-brand' : 'bg-gray-300',
                                    isLocked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                                )}
                                disabled={isLocked}
                                aria-checked={allSelected}
                                role="switch"
                            >
                                <span className={cn(
                                    'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200',
                                    allSelected ? 'translate-x-5' : 'translate-x-0',
                                )} />
                            </button>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-800">Select All</p>
                                <p className="text-xs text-muted-foreground">Enables/Disables all permissions for this role</p>
                            </div>
                        </div>
                    </div>
                </div>

                {isLocked && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        The <strong>super_admin</strong> role has all permissions and cannot be modified.
                    </div>
                )}

                {/* Permission cards grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {permissionGroups.map((group) => {
                        const groupNames = group.permissions.map((p) => p.name);
                        const allGroupChecked = groupNames.every((n) => checkedSet.has(n));
                        const someGroupChecked = groupNames.some((n) => checkedSet.has(n));
                        const isCollapsed = collapsed.has(group.group);

                        return (
                            <div key={group.group} className="overflow-hidden rounded-xl border border-border bg-white shadow-xs">
                                {/* Card header */}
                                <div className="flex items-start justify-between gap-2 border-b border-border px-4 py-3">
                                    <div>
                                        <p className="font-semibold text-gray-900">{group.group}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {groupNames.filter((n) => checkedSet.has(n)).length} / {groupNames.length} selected
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => toggleCollapse(group.group)}
                                        className="mt-0.5 text-muted-foreground hover:text-foreground"
                                    >
                                        {isCollapsed
                                            ? <ChevronDown className="h-4 w-4" />
                                            : <ChevronUp className="h-4 w-4" />
                                        }
                                    </button>
                                </div>

                                {!isCollapsed && (
                                    <div className="px-4 py-3">
                                        {/* Select all for group */}
                                        <button
                                            type="button"
                                            onClick={() => !isLocked && toggleGroup(group)}
                                            disabled={isLocked}
                                            className="mb-3 text-xs font-medium text-accent-brand hover:text-accent-brand/80 disabled:pointer-events-none disabled:opacity-40"
                                        >
                                            {allGroupChecked ? 'Deselect all' : 'Select all'}
                                        </button>

                                        {/* Permission checkboxes in 2-col grid */}
                                        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                                            {group.permissions.map((perm) => (
                                                <label
                                                    key={perm.name}
                                                    className={cn(
                                                        'flex cursor-pointer items-center gap-2',
                                                        isLocked && 'cursor-not-allowed',
                                                    )}
                                                >
                                                    <span className={cn(
                                                        'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                                                        checkedSet.has(perm.name)
                                                            ? 'border-accent-brand bg-accent-brand'
                                                            : 'border-gray-300 bg-white',
                                                    )}>
                                                        {checkedSet.has(perm.name) && (
                                                            <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 12 12" fill="none">
                                                                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                            </svg>
                                                        )}
                                                    </span>
                                                    <input
                                                        type="checkbox"
                                                        className="sr-only"
                                                        checked={checkedSet.has(perm.name)}
                                                        onChange={() => !isLocked && togglePerm(perm.name)}
                                                        disabled={isLocked}
                                                    />
                                                    <span className="text-sm text-gray-700">{perm.label}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Bottom save */}
                <div className="flex justify-end gap-3 pt-2">
                    <Link href="/admin/roles">
                        <Button variant="outline">Cancel</Button>
                    </Link>
                    <Button
                        className="bg-brand text-white hover:bg-brand/90"
                        onClick={handleSubmit}
                        disabled={form.processing || isLocked}
                    >
                        {form.processing ? 'Saving…' : isCreate ? 'Create Role' : 'Save changes'}
                    </Button>
                </div>
            </div>

            {/* Delete dialog */}
            <Dialog open={showDelete} onOpenChange={(v) => { if (!v) setShowDelete(false); }}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Delete Role</DialogTitle>
                        <DialogDescription>
                            Delete <strong>{role?.name}</strong>? This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDelete(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                            <Trash2 className="mr-1.5 h-4 w-4" />
                            {deleting ? 'Deleting…' : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

RoleEdit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Roles', href: '/admin/roles' },
    ],
};
