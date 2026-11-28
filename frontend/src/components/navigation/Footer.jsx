import { Link } from 'react-router-dom';
import { Github, Globe, Mail, Twitter } from 'lucide-react';
import { Logo } from '../common/SEO';

export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-bg-secondary/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4 md:col-span-1">
            <Logo />
            <p className="text-sm leading-relaxed text-text-secondary">
              Build and publish a developer-grade portfolio on your own{' '}
              <span className="text-text-primary">username.fullnesslabs.online</span> subdomain in
              minutes.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="rounded-lg border border-border-subtle bg-bg-card p-2 text-text-secondary transition-colors hover:text-text-primary"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter / X"
                className="rounded-lg border border-border-subtle bg-bg-card p-2 text-text-secondary transition-colors hover:text-text-primary"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="https://fullnesslabs.online"
                target="_blank"
                rel="noreferrer"
                aria-label="Fullness Labs Website"
                className="rounded-lg border border-border-subtle bg-bg-card p-2 text-text-secondary transition-colors hover:text-text-primary"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-text-primary">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
              <li>
                <Link to="/features" className="hover:text-text-primary">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/templates" className="hover:text-text-primary">
                  Templates
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-text-primary">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-text-primary">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
              <li>
                <Link to="/#how-it-works" className="hover:text-text-primary">
                  About
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support@fullnesslabs.online"
                  className="inline-flex items-center gap-1.5 hover:text-text-primary"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-text-primary">Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
              <li>
                <Link to="/privacy" className="hover:text-text-primary">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-text-primary">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border-subtle pt-6 text-xs text-text-secondary sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Fullness Labs. All rights reserved.</p>
          <p>fullnesslabs.online</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
