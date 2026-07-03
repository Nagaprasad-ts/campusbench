import { Link, usePage } from '@inertiajs/react';
import { FileText, Globe, Image, Layout, LayoutGrid, Menu, ShieldCheck, Users } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'View Website',
        href: '/',
        icon: Globe,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const perms: string[] = auth.user.permissions ?? [];
    const can = (p: string) => perms.includes(p);

    const contentNavItems: NavItem[] = [
        ...(can('pages.view') ? [{ title: 'Pages', href: '/admin/pages', icon: FileText } as NavItem] : []),
        ...(can('media.view') ? [{ title: 'Media', href: '/admin/media', icon: Image } as NavItem] : []),
        ...(can('menus.manage') ? [{ title: 'Menus', href: '/admin/menus', icon: Menu } as NavItem] : []),
        ...(can('layout.manage') ? [{ title: 'Layout', href: '/admin/layout', icon: Layout } as NavItem] : []),
    ];

    const settingsNavItems: NavItem[] = [
        ...(can('users.manage') ? [{ title: 'Users', href: '/admin/users', icon: Users } as NavItem] : []),
        ...(can('roles.manage') ? [{ title: 'Roles', href: '/admin/roles', icon: ShieldCheck } as NavItem] : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
                {contentNavItems.length > 0 && <NavAdmin label="Content" items={contentNavItems} />}
                {settingsNavItems.length > 0 && <NavAdmin label="Settings" items={settingsNavItems} />}
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

function NavAdmin({ label, items }: { label: string; items: NavItem[] }) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentOrParentUrl(item.href)}
                            tooltip={{ children: item.title }}
                        >
                            <Link href={item.href} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
