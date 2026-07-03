import { Head, Link, router, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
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

type UserData = {
    id: number;
    name: string;
    email: string;
    role: string;
    email_verified_at: string | null;
} | null;

type RoleOption = { id: number; name: string };

type Props = {
    user: UserData;
    roles: RoleOption[];
};

function PasswordInput({
    id,
    value,
    onChange,
    placeholder,
}: {
    id: string;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
}) {
    const [show, setShow] = useState(false);
    return (
        <div className="relative">
            <Input
                id={id}
                type={show ? 'text' : 'password'}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="pr-9"
                autoComplete="new-password"
            />
            <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                tabIndex={-1}
            >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
        </div>
    );
}

export default function UserEdit({ user, roles }: Props) {
    const isCreate = user === null;

    const form = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: user?.role ?? roles[0]?.name ?? '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = () => {
        if (isCreate) {
            form.post('/admin/users');
        } else {
            form.patch(`/admin/users/${user!.id}`);
        }
    };

    // Delete
    const [showDelete, setShowDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const handleDelete = () => {
        if (!user) return;
        setDeleting(true);
        router.delete(`/admin/users/${user.id}`, {
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <>
            <Head title={isCreate ? 'New User' : `Edit User — ${user?.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground">
                            <Link href="/admin/users" className="hover:underline">Users</Link>
                            <span className="mx-1.5 text-muted-foreground/50">›</span>
                            {isCreate ? 'Create' : 'Edit'}
                        </p>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            {isCreate ? 'New User' : 'Edit User'}
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        {!isCreate && (
                            <Button variant="destructive" onClick={() => setShowDelete(true)}>
                                <Trash2 className="mr-1.5 h-4 w-4" />
                                Delete
                            </Button>
                        )}
                        <Button
                            className="bg-brand text-white hover:bg-brand/90"
                            onClick={handleSubmit}
                            disabled={form.processing}
                        >
                            {form.processing ? 'Saving…' : isCreate ? 'Create User' : 'Save changes'}
                        </Button>
                    </div>
                </div>

                {/* Form card */}
                <div className="rounded-xl border border-border bg-white p-6 shadow-xs">
                    <div className="grid gap-5 sm:grid-cols-2">
                        {/* Name */}
                        <div>
                            <Label htmlFor="name" className="text-xs font-semibold">
                                Full name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                placeholder="Jane Smith"
                                className="mt-1"
                            />
                            {form.errors.name && (
                                <p className="mt-1 text-xs text-red-600">{form.errors.name}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <Label htmlFor="email" className="text-xs font-semibold">
                                Email <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={form.data.email}
                                onChange={(e) => form.setData('email', e.target.value)}
                                placeholder="jane@example.com"
                                className="mt-1"
                            />
                            {form.errors.email && (
                                <p className="mt-1 text-xs text-red-600">{form.errors.email}</p>
                            )}
                        </div>

                        {/* Role */}
                        <div>
                            <Label htmlFor="role" className="text-xs font-semibold">
                                Role <span className="text-red-500">*</span>
                            </Label>
                            <select
                                id="role"
                                value={form.data.role}
                                onChange={(e) => form.setData('role', e.target.value)}
                                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus:border-accent-brand focus:outline-none"
                            >
                                {roles.map((r) => (
                                    <option key={r.id} value={r.name}>{r.name}</option>
                                ))}
                            </select>
                            {form.errors.role && (
                                <p className="mt-1 text-xs text-red-600">{form.errors.role}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <Label htmlFor="password" className="text-xs font-semibold">
                                {isCreate ? (
                                    <>Password <span className="text-red-500">*</span></>
                                ) : (
                                    <>New password <span className="font-normal text-muted-foreground">(optional)</span></>
                                )}
                            </Label>
                            <div className="mt-1">
                                <PasswordInput
                                    id="password"
                                    value={form.data.password}
                                    onChange={(v) => form.setData('password', v)}
                                    placeholder={isCreate ? 'Min 8 characters' : 'Leave blank to keep current'}
                                />
                            </div>
                            {form.errors.password && (
                                <p className="mt-1 text-xs text-red-600">{form.errors.password}</p>
                            )}
                        </div>

                        {/* Confirm password */}
                        {(isCreate || form.data.password) && (
                            <div>
                                <Label htmlFor="password_confirmation" className="text-xs font-semibold">
                                    Confirm password
                                </Label>
                                <div className="mt-1">
                                    <PasswordInput
                                        id="password_confirmation"
                                        value={form.data.password_confirmation}
                                        onChange={(v) => form.setData('password_confirmation', v)}
                                        placeholder="Repeat password"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom actions */}
                <div className="flex justify-end gap-3 pt-2">
                    <Link href="/admin/users">
                        <Button variant="outline">Cancel</Button>
                    </Link>
                    <Button
                        className="bg-brand text-white hover:bg-brand/90"
                        onClick={handleSubmit}
                        disabled={form.processing}
                    >
                        {form.processing ? 'Saving…' : isCreate ? 'Create User' : 'Save changes'}
                    </Button>
                </div>
            </div>

            {/* Delete dialog */}
            <Dialog open={showDelete} onOpenChange={(v) => { if (!v) setShowDelete(false); }}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Delete User</DialogTitle>
                        <DialogDescription>
                            Delete <strong>{user?.name}</strong>? This cannot be undone.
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

UserEdit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Users', href: '/admin/users' },
    ],
};
