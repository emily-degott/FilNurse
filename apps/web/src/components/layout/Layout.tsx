import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { AdminViewBanner } from './AdminViewBanner';
import { Footer } from './Footer';

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <AdminViewBanner />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}
