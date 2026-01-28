import { BrowserRouter } from 'react-router-dom';
import { QueryProvider } from '@core/providers/QueryProvider';
import { AppRoutes } from '@core/router/routes';
import { Toaster } from '@shared/components/ui/Toast';

export function App() {
  return (
    <QueryProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster />
      </BrowserRouter>
    </QueryProvider>
  );
}
