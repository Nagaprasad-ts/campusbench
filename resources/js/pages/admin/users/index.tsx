import { Head, Link, router, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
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

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string;
    email_verified_at: string | null;
    created_at: string;
};

type Props = { users: UserRow[] };

export default function UsersIndex({ users }: Props) {
    const { auth, flash } = usePage().props as { auth: { user: { id: number } }; flash?: Record<string, string> };
    const currentUserId = auth.user.id;

    const [search, setSearch] = useState('');
    const [deletingUser, setDeletingUser] = useState<UserRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    const filtered = users.filter(
        (u) =>
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase()),
    );

    const handleDelete = () => {
        if (!deletingUser) return;
        setDeleting(true);
        router.delete(`/admin/users/${deletingUser.id}`, {
            onFinish: () => { setDeleting(false); setDeletingUser(null); },
        });
    };

    const initials = (name: string) =>
        name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

    return (
        <>
            <Head title="Users" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground">
                            <Link href="/admin/users" className="hover:underline">Users</Link>
                            <span className="mx-1.5 text-muted-foreground/50">›</span>
                            List
                        </p>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Users</h1>
                    </div>
                    <Link href="/admin/users/create">
                        <Button className="bg-brand text-white hover:bg-brand/90">
                            <Plus className="mr-1.5 h-4 w-4" />
                            New User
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Email</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Role</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Verified</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Joined</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">
                                        No users found.
                                    </td>
                                </tr>
                            )}
                            {filtered.map((user) => (
                                <tr key={user.id} className="group transition-colors hover:bg-muted/30">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-brand/10 text-xs font-semibold text-accent-brand">
                                                {initials(user.name)}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <span className="font-semibold text-gray-900">{user.name}</span>
                                                {user.id === currentUserId && (
                                                    <span className="rounded-full bg-accent-brand/10 px-1.5 py-0.5 text-[10px] font-medium text-accent-brand">
                                                        you
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                                    <td className="px-4 py-3">
                                        {user.role ? (
                                            <span className="rounded-full border border-accent-brand/30 bg-accent-brand/10 px-2.5 py-0.5 text-xs font-medium text-accent-brand">
                                                {user.role}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">—</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        {user.email_verified_at ? (
                                            <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
                                                Verified
                                            </span>
                                        ) : (
                                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                                                Unverified
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {new Date(user.created_at).toLocaleDateString('en-IN', {
                                            day: '2-digit', month: 'short', year: 'numeric',
                                        })}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-3">
                                            <Link
                                                href={`/admin/users/${user.id}/edit`}
                                                className="flex items-center gap-1 text-xs font-medium text-accent-brand hover:text-accent-brand/80"
                                            >
                                                <Pencil className="h-3 w-3" /> Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => setDeletingUser(user)}
                                                disabled={user.id === currentUserId}
                                                className={cn(
                                                    'flex items-center gap-1 text-xs font-medium',
                                                    user.id === currentUserId
                                                        ? 'cursor-not-allowed text-muted-foreground/40'
                                                        : 'text-red-600 hover:text-red-700',
                                                )}
                                                title={user.id === currentUserId ? 'Cannot delete yourself' : 'Delete'}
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
                        <span>Showing {filtered.length} of {users.length} result{users.length !== 1 ? 's' : ''}</span>
                    </div>
                </div>
            </div>

            {/* Delete confirm */}
            <Dialog open={!!deletingUser} onOpenChange={(v) => { if (!v) setDeletingUser(null); }}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Delete User</DialogTitle>
                        <DialogDescription>
                            Delete <strong>{deletingUser?.name}</strong>? This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingUser(null)}>Cancel</Button>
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

UsersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Users', href: '/admin/users' },
    ],
};
