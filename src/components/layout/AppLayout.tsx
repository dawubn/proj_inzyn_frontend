// src/components/layout/AppLayout.tsx

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  User,
  LogOut,
  ShieldCheck,
  LayoutGrid,
  Users,
  Settings,
} from 'lucide-react';

import { useMe } from '@/hooks/auth/useMe';
import { useLogout } from '@/api/auth-wrapper';
import { useAppNavigation, menuItems } from '@/hooks/navigation/useAppNavigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import LegalLinks from '@/components/public/LegalLinks';
import { ADMIN_ROUTE, ADMIN_SETTINGS_ROUTE, ADMIN_USERS_ROUTE } from '@/lib/adminRoutes';
import NotificationsBell from './NotificationsBell';
import UnavailableFeatures from './UnavailableFeatures';

const ADMIN_MENU = [
  { label: 'Overview', path: ADMIN_ROUTE, icon: LayoutGrid, exact: true },
  { label: 'Users', path: ADMIN_USERS_ROUTE, icon: Users },
  { label: 'Global settings', path: ADMIN_SETTINGS_ROUTE, icon: Settings },
];

type MenuButtonProps = {
  label: string;
  path: string;
  icon: React.ElementType;
  /** Active only on this exact path, not on the pages below it */
  exact?: boolean;
};

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { data: user } = useMe();
  const { navigate, currentPath, breadcrumbs } = useAppNavigation();
  const logoutMutation = useLogout();
  const isAdmin = user?.role === 'admin';

  function handleLogoutClick() {
    logoutMutation.mutate();
    setIsSidebarOpen(false);
  }

  const formatRole = (role: string | undefined) => {
    if (!role?.trim()) return '—';

    return role
      .trim()
      .split('_')
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  function renderMenuButton({ label, path, icon: Icon, exact = false }: MenuButtonProps) {
    const isActive = currentPath === path || (!exact && currentPath.startsWith(`${path}/`));

    return (
      <button
        key={path}
        onClick={() => {
          navigate(path);
          setIsSidebarOpen(false);
        }}
        className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
          isActive
            ? 'bg-white font-medium text-black shadow-sm'
            : 'text-gray-600 hover:bg-white/70 hover:text-black'
        }`}
      >
        <Icon size={16} />
        {label}
      </button>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white lg:h-screen lg:min-h-0">
      <header className="flex shrink-0 items-start justify-between px-4 py-4 sm:px-8 sm:py-6">
        <div className="min-w-0 flex-1">
          <h1
            onClick={() => navigate('/dashboard')}
            className="cursor-pointer text-lg font-semibold transition-opacity hover:opacity-70"
          >
            CerberDoc
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-1 text-xs text-gray-500 sm:mt-4 sm:gap-3 sm:text-sm">
            {breadcrumbs.length > 1 && (
              <button
                type="button"
                aria-label="Back"
                onClick={() => navigate(breadcrumbs[breadcrumbs.length - 2].path)}
                className="-my-2 -ml-2 cursor-pointer rounded-md p-2 text-gray-700 hover:bg-gray-100 hover:text-black"
              >
                <ArrowLeft className="h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]" />
              </button>
            )}

            {breadcrumbs.map((breadcrumb, index) => {
              const isLast = index === breadcrumbs.length - 1;

              return (
                <div key={breadcrumb.path} className="flex min-w-0 items-center gap-1 sm:gap-3">
                  <span
                    onClick={() => {
                      if (!isLast) navigate(breadcrumb.path);
                    }}
                    className={
                      isLast
                        ? 'min-w-0 break-all font-medium text-gray-900'
                        : 'cursor-pointer hover:text-black'
                    }
                  >
                    {breadcrumb.label}
                  </span>

                  {!isLast && <ChevronRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <UnavailableFeatures />
          <NotificationsBell />
          <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="flex shrink-0 cursor-pointer items-center gap-3 rounded-full hover:bg-gray-50"
              >
                {isAdmin && (
                  <span className="rounded-full border border-[#E5E5E5] bg-white px-2 py-0.5 text-[11px] font-semibold text-gray-700">
                    Admin
                  </span>
                )}
                <Avatar className="h-10 w-10 after:border-[#E5E5E5]">
                  <AvatarFallback className="bg-white text-gray-600">
                    <User size={18} />
                  </AvatarFallback>
                </Avatar>
                <ChevronDown size={16} className="text-gray-500" />
              </button>
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[280px] border-l border-[#E5E5E5] bg-[#F5F5F5]/80 px-6 py-6 backdrop-blur-md [&>button]:cursor-pointer"
            >
              <SheetHeader className="p-0">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <SheetDescription className="sr-only">
                  Application navigation and user account options
                </SheetDescription>

                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 after:border-[#E5E5E5]">
                    <AvatarFallback className="bg-white text-gray-600">
                      <User size={18} />
                    </AvatarFallback>
                  </Avatar>

                  <div>
                    <p className="text-sm font-medium">{user?.email ?? '—'}</p>
                    <p className="text-xs text-gray-500">{formatRole(user?.role)}</p>
                  </div>
                </div>
              </SheetHeader>

              <Separator className="my-6 bg-[#E5E5E5]" />

              <nav className="space-y-6">
                <div>
                  <p className="mb-2 text-xs font-semibold text-gray-500">Menu</p>
                  <div className="space-y-1">{menuItems.slice(0, 4).map(renderMenuButton)}</div>
                </div>

                {isAdmin && (
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                      <ShieldCheck size={14} aria-hidden /> Admin panel
                    </p>
                    <div className="space-y-1">{ADMIN_MENU.map(renderMenuButton)}</div>
                  </div>
                )}

                <div>
                  <p className="mb-2 text-xs font-semibold text-gray-500">Account</p>
                  {renderMenuButton({
                    label: 'Account details',
                    path: '/account-details',
                    icon: User,
                  })}
                </div>
              </nav>

              <div className="absolute bottom-6 left-6 right-6 space-y-4">
                <LegalLinks onNavigate={() => setIsSidebarOpen(false)} />

                <Button
                  onClick={handleLogoutClick}
                  disabled={logoutMutation.isPending}
                  className="h-10 w-full cursor-pointer rounded-lg bg-[#171717] text-white hover:bg-[#2A2A2A] disabled:opacity-50"
                >
                  <LogOut size={16} />
                  {logoutMutation.isPending ? 'Logging out...' : 'Log out'}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="px-4 pb-4 sm:px-8 sm:pb-8 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        <div className="rounded-sm bg-white">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
