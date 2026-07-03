import { Head, Link, router, usePage } from '@inertiajs/react';
import { Lock, Pencil, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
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
import { cn } from '@/lib/utils';

type Role = {
    id: number;
    name: string;
    guard_name: string;
    permissions_count: number;
    users_count: number;
    is_system: boolean;
    updated_at: string;
};

type Props = { roles: Role[] };

export default function RolesIndex({ roles }: Props) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    const [search, setSearch] = useState('');
    const [deletingRole, setDeletingRole] = useState<Role | null>(null);
    const [deleting, setDeleting] = useState(false);

    const filtered = roles.filter((r) =>
        r.name.toLowerCase().includes(search.toLowerCase()),
    );

    const handleDelete = () => {
        if (!deletingRole) return;
        setDeleting(true);
        router.delete(`/admin/roles/${deletingRole.id}`, {
            onFinish: () => { setDeleting(false); setDeletingRole(null); },
        });
    };

    return (
        <>
            <Head title="Roles" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground">
                            <Link href="/admin/roles" className="hover:underline">Roles</Link>
                            <span className="mx-1.5 text-muted-foreground/50">›</span>
                            List
                        </p>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Roles</h1>
                    </div>
                    <Link href="/admin/roles/create">
                        <Button className="bg-brand text-white hover:bg-brand/90">
                            <Plus className="mr-1.5 h-4 w-4" />
                            New Role
                        </Button>
                    </Link>
                </div>

                {flash?.success && (
                    <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                        {flash.error}
                    </div>
                )}

                {/* Table card */}
                <div className="overflow-hidden rounded-xl border border-border bg-white shadow-xs">
                    {/* Search toolbar */}
                    <div className="flex items-center justify-end border-b border-border px-4 py-3">
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search"
                                className="h-8 pl-8 text-sm"
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border bg-transparent">
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Name</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Guard Name</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Permissions</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Users</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Updated At</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">
                                        No roles found.
                                    </td>
                                </tr>
                            )}
                            {filtered.map((role) => (
                                <tr key={role.id} className="group transition-colors hover:bg-muted/30">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck className={cn(
                                                'h-4 w-4 shrink-0',
                                                role.name === 'super_admin' ? 'text-brand' : 'text-accent-brand',
                                            )} />
                                            <span className="font-semibold text-gray-900">{role.name}</span>
                                            {role.is_system && (
                                                <span className="flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                                    <Lock className="h-2.5 w-2.5" /> system
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="rounded-full border border-accent-brand/30 bg-accent-brand/10 px-2 py-0.5 text-xs font-medium text-accent-brand">
                                            {role.guard_name}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="rounded-full border border-accent-brand/30 bg-accent-brand/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-accent-brand">
                                            {role.permissions_count}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 tabular-nums text-muted-foreground">
                                        {role.users_count}
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {new Date(role.updated_at).toLocaleDateString('en-IN', {
                                            day: '2-digit', month: 'short', year: 'numeric',
                                            hour: '2-digit', minute: '2-digit',
                                        })}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-3">
                                            <Link
                                                href={`/admin/roles/${role.id}/edit`}
                                                className="flex items-center gap-1 text-xs font-medium text-accent-brand hover:text-accent-brand/80"
                                            >
                                                <Pencil className="h-3 w-3" /> Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => setDeletingRole(role)}
                                                disabled={role.is_system}
                                                className={cn(
                                                    'flex items-center gap-1 text-xs font-medium',
                                                    role.is_system
                                                        ? 'cursor-not-allowed text-muted-foreground/40'
                                                        : 'text-red-600 hover:text-red-700',
                                                )}
                                                title={role.is_system ? 'System roles cannot be deleted' : 'Delete'}
                                            >
                                                <Trash2 className="h-3 w-3" /> Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Footer */}
                    <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
                        <span>Showing {filtered.length} of {roles.length} result{roles.length !== 1 ? 's' : ''}</span>
                    </div>
                </div>
            </div>

            {/* Delete confirm */}
            <Dialog open={!!deletingRole} onOpenChange={(v) => { if (!v) setDeletingRole(null); }}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Delete Role</DialogTitle>
                        <DialogDescription>
                            Delete <strong>{deletingRole?.name}</strong>?
                            {deletingRole && deletingRole.users_count > 0 && (
                                <span className="mt-1 block text-amber-700">
                                    {deletingRole.users_count} user{deletingRole.users_count !== 1 ? 's have' : ' has'} this role — they will need to be reassigned.
                                </span>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingRole(null)}>Cancel</Button>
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

RolesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Roles', href: '/admin/roles' },
    ],
};
