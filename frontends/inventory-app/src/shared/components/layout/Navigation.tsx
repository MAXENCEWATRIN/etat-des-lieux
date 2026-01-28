import { NavLink } from 'react-router-dom';
import { Home, Building2, ClipboardList, AlertTriangle } from 'lucide-react';
import { cn } from '@shared/utils/cn';

const navItems = [
  { to: '/', label: 'Accueil', icon: Home },
  { to: '/properties', label: 'Biens', icon: Building2 },
  { to: '/inspections', label: 'États des lieux', icon: ClipboardList },
  { to: '/attention-points', label: "Points d'attention", icon: AlertTriangle },
];

export function Navigation() {
  return (
    <nav className="flex-1 space-y-1 bg-background px-3 py-4 border-r">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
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
  );
}
