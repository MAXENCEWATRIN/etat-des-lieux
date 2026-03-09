import { Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@shared/components/ui/Button';
import { useUiStore } from '@core/stores/ui.store';
import uplaceLogo from '@/assets/uplace-logo.png';

export function Header() {
  const { isMobileNavOpen, toggleMobileNav } = useUiStore();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-full items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <img src={uplaceLogo} alt="UPlace" className="h-7" />
          <span className="hidden sm:inline text-sm font-medium text-muted-foreground">
            Gestionnaire d'etats des lieux
          </span>
        </Link>

        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={toggleMobileNav}
          aria-label={isMobileNavOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        >
          {isMobileNavOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </Button>

        {/* Desktop user info placeholder */}
        <div className="hidden lg:flex lg:items-center lg:gap-4">
          <span className="text-sm text-muted-foreground">
            Gestionnaire d'etats des lieux
          </span>
        </div>
      </div>
    </header>
  );
}
