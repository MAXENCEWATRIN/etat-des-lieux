import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Navigation } from './Navigation';
import { MobileNav } from './MobileNav';
import { useUiStore } from '@core/stores/ui.store';
import { useConfig } from '@shared/hooks/useConfig';

export function Layout() {
  const isMobileNavOpen = useUiStore((state) => state.isMobileNavOpen);

  // Load backend config (speechToTextMode, llmEnabled, etc.) on app startup
  useConfig();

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
        <main className="flex-1 lg:pl-64 pt-16">
          <div className="px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
