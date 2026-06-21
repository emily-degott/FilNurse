import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuthStore, type UserRole } from '@/auth/auth.store';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
}

const NAV_ITEMS_BY_ROLE: Record<UserRole, NavItem[]> = {
  NURSE: [
    { to: '/nurse/dashboard', label: 'Dashboard' },
    { to: '/nurse/onboarding', label: 'Profil' },
    { to: '/nurse/documents', label: 'Dokumente' },
    { to: '/nurse/settings', label: 'Einstellungen' },
  ],
  HOSPITAL_ADMIN: [
    { to: '/hospital/dashboard', label: 'Dashboard' },
    { to: '/hospital/dashboard#profil', label: 'Profil' },
    { to: '/hospital/dashboard#anforderungen', label: 'Anforderungen' },
    { to: '/hospital/settings', label: 'Einstellungen' },
  ],
  OPERATOR: [
    { to: '/operator/dashboard', label: 'Dashboard' },
    { to: '/operator/users', label: 'Nutzer' },
    { to: '/operator/requirements', label: 'Anforderungen' },
  ],
  AGENCY_ADMIN: [
    { to: '/agency/dashboard', label: 'Dashboard' },
    { to: '/agency/dashboard#pflegekraefte', label: 'Pflegekräfte' },
    { to: '/agency/dashboard#kliniken', label: 'Kliniken' },
    { to: '/agency/dashboard#cases', label: 'Cases' },
    { to: '/agency/settings', label: 'Einstellungen' },
  ],
};

const PUBLIC_NAV_ITEMS: NavItem[] = [
  { to: '/#fuer-pflegekraefte', label: 'Für Pflegekräfte' },
  { to: '/#fuer-kliniken', label: 'Für Kliniken' },
];

function navLinkClasses({ isActive }: { isActive: boolean }) {
  return cn(
    'rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
  );
}

function Logo() {
  return (
    <Link to="/" className="text-base font-semibold tracking-tight text-foreground">
      FilNurse
    </Link>
  );
}

function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Logo />

        <NavigationMenu className="hidden md:flex">
          <NavigationMenuList>
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavigationMenuItem key={item.label}>
                <NavigationMenuLink
                  href={item.to}
                  className={cn(navigationMenuTriggerStyle(), 'text-muted-foreground hover:text-foreground')}
                >
                  {item.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
            <NavigationMenuItem>
              <Link to="/login" className={cn(navigationMenuTriggerStyle(), 'text-muted-foreground hover:text-foreground')}>
                Anmelden
              </Link>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <Link to="/register">
                <Button size="sm">Registrieren</Button>
              </Link>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <button
          type="button"
          aria-label="Menü öffnen"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-9 w-9 items-center justify-center rounded-md text-foreground md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-border px-4 py-3 md:hidden">
          {PUBLIC_NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.to}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/login"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground"
            onClick={() => setMenuOpen(false)}
          >
            Anmelden
          </Link>
          <Link to="/register" onClick={() => setMenuOpen(false)}>
            <Button size="sm" className="w-full">
              Registrieren
            </Button>
          </Link>
        </nav>
      )}
    </header>
  );
}

function AuthenticatedHeader({ role }: { role: UserRole }) {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = NAV_ITEMS_BY_ROLE[role];

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.label} to={item.to} className={navLinkClasses} end>
              {item.label}
            </NavLink>
          ))}
          <Button variant="ghost" size="sm" onClick={() => void handleLogout()}>
            Logout
          </Button>
        </nav>

        <button
          type="button"
          aria-label="Menü öffnen"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-9 w-9 items-center justify-center rounded-md text-foreground md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-border px-4 py-3 md:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={navLinkClasses}
              end
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <Button variant="ghost" size="sm" className="justify-start" onClick={() => void handleLogout()}>
            Logout
          </Button>
        </nav>
      )}
    </header>
  );
}

export function Header() {
  const user = useAuthStore((state) => state.user);
  return user ? <AuthenticatedHeader role={user.role} /> : <PublicHeader />;
}
