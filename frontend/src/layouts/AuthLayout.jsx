import { Link, Outlet } from 'react-router-dom';
import { Logo } from '../components/common/SEO';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg-primary text-text-primary">
      <header className="border-b border-border-subtle px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <Link
            to="/"
            className="text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
          >
            Back to Home
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
