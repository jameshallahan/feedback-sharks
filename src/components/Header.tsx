'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Header() {
  const pathname = usePathname();
  const [coachName, setCoachName] = useState<string | null>(null);
  const [isHeadCoach, setIsHeadCoach] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setCoachName(localStorage.getItem('coachName'));
    setIsHeadCoach(localStorage.getItem('isHeadCoach') === 'true');
  }, [pathname]);

  const isLanding = pathname === '/';

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/players', label: 'Players' },
    { href: '/rounds', label: 'Rounds' },
  ];

  return (
    <header className="bg-sharks-dark text-white shadow-lg">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href={coachName ? '/dashboard' : '/'} className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sharks-blue rounded-full flex items-center justify-center font-bold text-lg">
            SS
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight">Sorrento Sharks</h1>
            <p className="text-xs text-blue-200">Feedback Tracker</p>
          </div>
        </Link>

        {!isLanding && coachName && (
          <>
            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors hover:text-white ${
                    pathname.startsWith(link.href) ? 'text-white' : 'text-blue-200'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center gap-3 ml-4 pl-4 border-l border-blue-400/30">
                <div className="text-right">
                  <p className="text-sm font-medium">{coachName}</p>
                  {isHeadCoach && (
                    <p className="text-xs text-yellow-300">Head Coach</p>
                  )}
                </div>
                <Link
                  href="/"
                  className="text-xs text-blue-200 hover:text-white underline"
                >
                  Switch
                </Link>
              </div>
            </nav>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 text-blue-200 hover:text-white"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Mobile menu */}
      {menuOpen && !isLanding && coachName && (
        <div className="md:hidden border-t border-blue-400/30 px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`block py-2 text-sm font-medium ${
                pathname.startsWith(link.href) ? 'text-white' : 'text-blue-200'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-blue-400/30 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{coachName}</p>
              {isHeadCoach && <p className="text-xs text-yellow-300">Head Coach</p>}
            </div>
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="text-xs text-blue-200 hover:text-white underline"
            >
              Switch Coach
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
