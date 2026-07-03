import { Head, Link, usePage } from '@inertiajs/react';
import { FileText, Globe, Image, Layout, Menu, ShieldCheck, Users } from 'lucide-react';
import { dashboard } from '@/routes';

type Stats = {
    pages: number;
    pages_published: number;
    media: number;
    users: number;
    menus: number;
};

type Props = { stats: Stats };

const statCards = (stats: Stats, perms: string[]) => {
    const can = (p: string) => perms.includes(p);
    return [
        can('pages.view') && {
            label: 'Pages',
            value: stats.pages,
            sub: `${stats.pages_published} published`,
            href: '/admin/pages',
            icon: FileText,
            color: 'bg-blue-50 text-blue-600',
        },
        can('media.view') && {
            label: 'Media Files',
            value: stats.media,
            sub: 'Uploaded files',
            href: '/admin/media',
            icon: Image,
            color: 'bg-violet-50 text-violet-600',
        },
        can('users.manage') && {
            label: 'Users',
            value: stats.users,
            sub: 'Team members',
            href: '/admin/users',
            icon: Users,
            color: 'bg-emerald-50 text-emerald-600',
        },
        can('menus.manage') && {
            label: 'Menus',
            value: stats.menus,
            sub: 'Navigation menus',
            href: '/admin/menus',
            icon: Menu,
            color: 'bg-amber-50 text-amber-600',
        },
    ].filter(Boolean) as {
        label: string;
        value: number;
        sub: string;
        href: string;
        icon: React.ComponentType<{ className?: string }>;
        color: string;
    }[];
};

const quickLinks = (perms: string[]) => {
    const can = (p: string) => perms.includes(p);
    return [
        can('pages.view') && {
            label: 'Pages',
            description: 'Create and manage your site pages',
            href: '/admin/pages',
            icon: FileText,
            cta: 'Go to Pages',
        },
        can('media.view') && {
            label: 'Media Library',
            description: 'Upload and organise images and files',
            href: '/admin/media',
            icon: Image,
            cta: 'Go to Media',
        },
        can('menus.manage') && {
            label: 'Menus',
            description: 'Build and configure navigation menus',
            href: '/admin/menus',
            icon: Menu,
            cta: 'Go to Menus',
        },
        can('layout.manage') && {
            label: 'Layout',
            description: 'Edit the global header and footer',
            href: '/admin/layout',
            icon: Layout,
            cta: 'Go to Layout',
        },
        can('users.manage') && {
            label: 'Users',
            description: 'Manage team members and their access',
            href: '/admin/users',
            icon: Users,
            cta: 'Go to Users',
        },
        can('roles.manage') && {
            label: 'Roles & Permissions',
            description: 'Define roles and what each can do',
            href: '/admin/roles',
            icon: ShieldCheck,
            cta: 'Go to Roles',
        },
    ].filter(Boolean) as {
        label: string;
        description: string;
        href: string;
        icon: React.ComponentType<{ className?: string }>;
        cta: string;
    }[];
};

export default function Dashboard({ stats }: Props) {
    const { auth } = usePage().props as { auth: { user: { name: string; permissions?: string[] } } };
    const perms: string[] = auth.user.permissions ?? [];
    const safeStats: Stats = stats ?? { pages: 0, pages_published: 0, media: 0, users: 0, menus: 0 };

    const stats_cards = statCards(safeStats, perms);
    const links = quickLinks(perms);

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-8 p-6">
                {/* Welcome */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                        Welcome back, {auth.user.name.split(' ')[0]}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">Here's an overview of your site.</p>
                </div>

                {/* Stat cards */}
                {stats_cards.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {stats_cards.map((card) => (
                            <Link
                                key={card.label}
                                href={card.href}
                                className="group flex flex-col gap-3 rounded-xl border border-border bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-muted-foreground">{card.label}</span>
                                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.color}`}>
                                        <card.icon className="h-4 w-4" />
                                    </span>
                                </div>
                                <div>
                                    <p className="text-3xl font-bold tabular-nums text-gray-900">{card.value}</p>
                                    <p className="mt-0.5 text-xs text-muted-foreground">{card.sub}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Quick links */}
                {links.length > 0 && (
                    <div>
                        <h2 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">Quick links</h2>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {links.map((link) => (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    className="group flex items-start gap-4 rounded-xl border border-border bg-white p-5 shadow-xs transition-all hover:border-accent-brand/30 hover:shadow-sm"
                                >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/5 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                                        <link.icon className="h-5 w-5" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-gray-900">{link.label}</p>
                                        <p className="mt-0.5 text-sm text-muted-foreground">{link.description}</p>
                                        <p className="mt-2 text-xs font-medium text-accent-brand group-hover:underline">{link.cta} →</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                {/* View site link */}
                <div className="flex items-center gap-2 pt-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <a href="/" target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-accent-brand hover:underline">
                        View live site
                    </a>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
