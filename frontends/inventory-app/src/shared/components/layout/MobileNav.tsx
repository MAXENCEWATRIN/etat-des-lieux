import { NavLink } from 'react-router-dom';
import { Home, Building2, ClipboardList, AlertTriangle } from 'lucide-react';
import { cn } from '@shared/utils/cn';
import { useUiStore } from '@core/stores/ui.store';

const navItems = [
  { to: '/', label: 'Accueil', icon: Home },
  { to: '/properties', label: 'Biens', icon: Building2 },
  { to: '/inspections', label: 'États des lieux', icon: ClipboardList },
  { to: '/attention-points', label: "Points d'attention", icon: AlertTriangle },
];

export function MobileNav() {
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  const handleNavClick = () => {
    setMobileNavOpen(false);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        onClick={() => setMobileNavOpen(false)}
      />

      {/* Navigation panel */}
      <div className="fixed inset-y-0 left-0 z-50 w-72 bg-background pt-16 shadow-xl lg:hidden">
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={handleNavClick}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  );
}
