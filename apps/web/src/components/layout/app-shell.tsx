'use client';

import { useAuth } from '@/components/auth/auth-provider';
import { useLocale } from '@/components/i18n/locale-provider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';
import { appNavItems } from './nav-items';

function Brand() {
  return (
    <Link
      className="flex items-center gap-3 rounded-xl text-base font-semibold tracking-tight text-slate-100"
      href="/"
    >
      <span className="grid size-9 place-items-center rounded-xl bg-brand font-mono text-sm font-bold text-slate-950">
        {'{ }'}
      </span>
      Syntaxia
    </Link>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { messages } = useLocale();
  const t = messages.nav;

  return (
    <nav aria-label="Application" className="flex flex-col gap-1">
      {appNavItems.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        return (
          <Link
            aria-current={active ? 'page' : undefined}
            className={cn(
              'group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              active
                ? 'bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
            )}
            href={item.href}
            key={item.href}
            onClick={onNavigate}
          >
            <Icon aria-hidden className="size-4 shrink-0" />
            <span className="flex-1">{t[item.labelKey]}</span>
            {active ? (
              <span aria-hidden className="size-1.5 rounded-full bg-brand" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return value.slice(0, 2).toUpperCase();
}

function UserMenu() {
  const { user, logout, singleUser } = useAuth();
  const { messages } = useLocale();
  const t = messages.nav;
  const router = useRouter();
  const displayName = user?.name?.trim() || user?.email || t.guest;
  const initials = getInitials(displayName);

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className="h-11 gap-2 rounded-full px-1.5 pr-2.5 sm:pr-3"
          variant="ghost"
        >
          <Avatar size="sm">
            <AvatarFallback className="bg-brand/15 text-xs font-semibold text-brand">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-32 truncate text-sm text-slate-300 sm:inline">
            {displayName}
          </span>
          <ChevronDown aria-hidden className="size-3.5 text-slate-500" />
          <span className="sr-only">{t.openUserMenu}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          <span className="block truncate text-sm">
            {user?.name?.trim() || t.signedIn}
          </span>
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {user?.email ?? t.noSession}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile">{t.profile}</Link>
        </DropdownMenuItem>
        {singleUser ? (
          <DropdownMenuItem disabled>
            <Sparkles aria-hidden className="size-4" />
            {t.localMode}
          </DropdownMenuItem>
        ) : user ? (
          <DropdownMenuItem
            onSelect={() => {
              void handleLogout();
            }}
          >
            <LogOut aria-hidden className="size-4" />
            {t.logOut}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem asChild>
            <Link href="/login">
              <LogIn aria-hidden className="size-4" />
              {t.signIn}
            </Link>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Sidebar() {
  const { messages } = useLocale();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/5 bg-[#050b1a] px-4 py-5 lg:flex">
      <Brand />
      <Separator className="my-5 bg-white/5" />
      <NavList />
      <div className="mt-auto space-y-4">
        <Separator className="bg-white/5" />
        <Link
          className="flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-white/5 hover:text-slate-300"
          href="/"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          {messages.nav.backToSite}
        </Link>
        <p className="px-3 text-[11px] leading-relaxed text-slate-600">
          {messages.common.localBeta}
        </p>
      </div>
    </aside>
  );
}

function TopBar({
  mobileOpen,
  onMobileOpenChange,
}: {
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const { messages } = useLocale();
  const t = messages.nav;
  const current = appNavItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/5 bg-surface/80 px-4 backdrop-blur sm:px-6">
      <Sheet onOpenChange={onMobileOpenChange} open={mobileOpen}>
        <SheetTrigger asChild>
          <Button
            aria-label={t.openNavigation}
            className="size-11 lg:hidden"
            size="icon"
            variant="ghost"
          >
            <Menu aria-hidden className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent
          className="w-72 gap-0 border-white/10 bg-[#050b1a] p-0"
          side="left"
        >
          <SheetHeader className="border-b border-white/5 px-4 py-4 text-left">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SheetDescription className="sr-only">
              Application sections
            </SheetDescription>
            <Brand />
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <NavList onNavigate={() => onMobileOpenChange(false)} />
          </div>
          <SheetFooter className="border-t border-white/5">
            <Link
              className="flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-white/5 hover:text-slate-300"
              href="/"
              onClick={() => onMobileOpenChange(false)}
            >
              <ArrowLeft aria-hidden className="size-3.5" />
              {messages.nav.backToSite}
            </Link>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <div className="lg:hidden">
        <Brand />
      </div>

      <div className="hidden items-center gap-2 lg:flex">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-600">
          {t.workspace}
        </span>
        <span aria-hidden className="text-slate-700">
          /
        </span>
        <span className="text-sm font-medium text-slate-300">
          {current ? t[current.labelKey] : t.overview}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <Badge
          className="hidden border-brand/20 bg-brand/10 text-brand sm:inline-flex"
          variant="outline"
        >
          <Sparkles aria-hidden className="size-3" />
          {messages.common.localBeta}
        </Badge>
        <UserMenu />
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="space-shell-bg min-h-screen bg-surface">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
        href="#main-content"
      >
        Skip to content
      </a>
      <Sidebar />
      <div className="lg:pl-64">
        <TopBar mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />
        <main
          className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8"
          id="main-content"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
