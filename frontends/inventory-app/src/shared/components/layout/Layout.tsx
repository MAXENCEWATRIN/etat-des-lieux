import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Navigation } from './Navigation';
import { MobileNav } from './MobileNav';
import { useUiStore } from '@core/stores/ui.store';

export function Layout() {
  const isMobileNavOpen = useUiStore((state) => state.isMobileNavOpen);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:pt-16">
          <Navigation />
        </aside>

        {/* Mobile navigation overlay */}
        {isMobileNavOpen && <MobileNav />}

        {/* Main content */}
        <main className="flex-1 lg:pl-64">
          <div className="px-4 py-6 sm:px-6 lg:px-8 pt-20 lg:pt-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
