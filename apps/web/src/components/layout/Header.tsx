import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuthStore, type UserRole } from '@/auth/auth.store';
import { useViewAsStore } from '@/auth/viewAs.store';
import { useLocale, type Locale } from '@/lib/i18n';
import type { de } from '@/locales/de';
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
  labelKey: 'dashboard' | 'agencyDirectory' | 'inquiries' | 'cooperations' | 'matches' | 'profile' | 'settings' | 'candidates' | 'cases' | 'checklist' | 'invoices' | 'forAgencies' | 'forHospitals' | 'service' | 'pricing';
  raw?: string;
}

const NAV_ITEMS_BY_ROLE: Record<UserRole, NavItem[]> = {
  HOSPITAL_ADMIN: [
    { to: '/hospital/dashboard', labelKey: 'dashboard' },
    { to: '/hospital/agencies', labelKey: 'agencyDirectory' },
    { to: '/hospital/inquiries', labelKey: 'inquiries' },
    { to: '/hospital/cooperations', labelKey: 'cooperations' },
    { to: '/hospital/matches', labelKey: 'matches' },
    { to: '/hospital/checklist', labelKey: 'checklist' },
    { to: '/hospital/profile', labelKey: 'profile' },
    { to: '/hospital/settings', labelKey: 'settings' },
  ],
  OPERATOR: [
    { to: '/operator/dashboard', labelKey: 'dashboard', raw: 'Dashboard' },
    { to: '/operator/dashboard#agenturen', labelKey: 'dashboard', raw: 'Agenturen' },
    { to: '/operator/dashboard#kliniken', labelKey: 'dashboard', raw: 'Kliniken' },
    { to: '/operator/dashboard#nutzer', labelKey: 'dashboard', raw: 'Nutzer' },
    { to: '/operator/dashboard#pruefung', labelKey: 'dashboard', raw: 'Prüfung' },
    { to: '/operator/dashboard#cases', labelKey: 'dashboard', raw: 'Cases' },
    { to: '/operator/dashboard#rechnungen', labelKey: 'dashboard', raw: 'Rechnungen' },
    { to: '/operator/dashboard#matches', labelKey: 'dashboard', raw: 'Matches' },
  ],
  AGENCY_ADMIN: [
    { to: '/agency/dashboard', labelKey: 'dashboard' },
    { to: '/agency/candidates', labelKey: 'candidates' },
    { to: '/agency/cases', labelKey: 'cases' },
    { to: '/agency/inquiries', labelKey: 'inquiries' },
    { to: '/agency/checklist', labelKey: 'checklist' },
    { to: '/agency/invoices', labelKey: 'invoices' },
    { to: '/agency/profile', labelKey: 'profile' },
    { to: '/agency/settings', labelKey: 'settings' },
  ],
};

const PUBLIC_NAV_ITEMS: NavItem[] = [
  { to: '/#fuer-agenturen', labelKey: 'forAgencies' },
  { to: '/#fuer-kliniken', labelKey: 'forHospitals' },
  { to: '/service', labelKey: 'service' },
  { to: '/pricing', labelKey: 'pricing' },
];

const LABEL_KEY_TO_I18N_KEY: Record<NavItem['labelKey'], keyof typeof de> = {
  dashboard: 'nav.dashboard',
  agencyDirectory: 'nav.agencyDirectory',
  inquiries: 'nav.inquiries',
  cooperations: 'nav.cooperations',
  matches: 'nav.matches',
  profile: 'nav.profile',
  settings: 'nav.settings',
  candidates: 'nav.candidates',
  cases: 'nav.cases',
  checklist: 'nav.checklist',
  invoices: 'nav.invoices',
  forAgencies: 'nav.forAgencies',
  forHospitals: 'nav.forHospitals',
  service: 'nav.service',
  pricing: 'nav.pricing',
};

function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();

  function toggle(next: Locale) {
    if (next !== locale) setLocale(next);
  }

  return (
    <div className="flex items-center overflow-hidden rounded-md border border-border text-xs font-medium">
      <button
        type="button"
        onClick={() => toggle('de')}
        className={cn('px-2 py-1', locale === 'de' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground')}
      >
        DE
      </button>
      <button
        type="button"
        onClick={() => toggle('en')}
        className={cn('px-2 py-1', locale === 'en' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground')}
      >
        EN
      </button>
    </div>
  );
}

function navLabel(item: NavItem, t: ReturnType<typeof useLocale>['t']): string {
  return item.raw ?? t(LABEL_KEY_TO_I18N_KEY[item.labelKey]);
}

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
  const { t } = useLocale();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Logo />

        <NavigationMenu className="hidden md:flex">
          <NavigationMenuList>
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavigationMenuItem key={item.to}>
                <NavigationMenuLink
                  href={item.to}
                  className={cn(navigationMenuTriggerStyle(), 'text-muted-foreground hover:text-foreground')}
                >
                  {navLabel(item, t)}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
            <NavigationMenuItem>
              <Link to="/login" className={cn(navigationMenuTriggerStyle(), 'text-muted-foreground hover:text-foreground')}>
                {t('nav.login')}
              </Link>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <Link to="/register">
                <Button size="sm">{t('nav.register')}</Button>
              </Link>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
        </div>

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
              key={item.to}
              href={item.to}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground"
              onClick={() => setMenuOpen(false)}
            >
              {navLabel(item, t)}
            </a>
          ))}
          <Link
            to="/login"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground"
            onClick={() => setMenuOpen(false)}
          >
            {t('nav.login')}
          </Link>
          <Link to="/register" onClick={() => setMenuOpen(false)}>
            <Button size="sm" className="w-full">
              {t('nav.register')}
            </Button>
          </Link>
          <div className="pt-2">
            <LanguageSwitcher />
          </div>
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
  const { t } = useLocale();
  const showLanguageSwitcher = role !== 'OPERATOR';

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
            <NavLink key={item.to} to={item.to} className={navLinkClasses} end>
              {navLabel(item, t)}
            </NavLink>
          ))}
          {showLanguageSwitcher && <LanguageSwitcher />}
          <Button variant="ghost" size="sm" onClick={() => void handleLogout()}>
            {t('nav.logout')}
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
              key={item.to}
              to={item.to}
              className={navLinkClasses}
              end
              onClick={() => setMenuOpen(false)}
            >
              {navLabel(item, t)}
            </NavLink>
          ))}
          {showLanguageSwitcher && (
            <div className="px-3 py-2">
              <LanguageSwitcher />
            </div>
          )}
          <Button variant="ghost" size="sm" className="justify-start" onClick={() => void handleLogout()}>
            {t('nav.logout')}
          </Button>
        </nav>
      )}
    </header>
  );
}

export function Header() {
  const user = useAuthStore((state) => state.user);
  const viewAs = useViewAsStore();

  if (viewAs.active && viewAs.type === 'public') return <PublicHeader />;
  if (viewAs.active && user) return <AuthenticatedHeader role={user.role} />;
  return user ? <AuthenticatedHeader role={user.role} /> : <PublicHeader />;
}
