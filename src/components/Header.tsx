import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ThemeMode } from '@/types/quiz';

export type AppView = 'home' | 'quiz' | 'results' | 'achievement' | 'dashboard' | 'history';

export interface HeaderProps {
  currentView: AppView;
  theme: ThemeMode;
  hasActiveQuiz: boolean;
  onNavigate: (view: AppView) => void;
  onToggleTheme: () => void;
}

const NAV_ITEMS: ReadonlyArray<{ view: AppView; label: string }> = [
  { view: 'home', label: 'Início' },
  { view: 'quiz', label: 'Desafio' },
  { view: 'dashboard', label: 'Meu desempenho' },
  { view: 'history', label: 'Histórico' },
];

export function Header({
  currentView,
  theme,
  hasActiveQuiz,
  onNavigate,
  onToggleTheme,
}: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentView]);

  const isTransparentHero = currentView === 'home' && !isScrolled && !mobileMenuOpen;

  const isNavActive = (view: AppView) => {
    if (view === 'quiz') {
      return currentView === 'quiz' || currentView === 'results' || currentView === 'achievement';
    }
    return currentView === view;
  };

  const handleSelectNav = (view: AppView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-200',
        isTransparentHero
          ? 'border-b border-transparent bg-transparent'
          : 'border-b border-border bg-surface/95 backdrop-blur-md'
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => handleSelectNav('home')}
          className="group flex min-w-0 items-center gap-2.5 rounded-md py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                d="M4 19.5V6.5C4 5.39543 4.89543 4.5 6 4.5H11.5C12.3284 4.5 13 5.17157 13 6V19.5C13 18.6716 12.3284 18 11.5 18H5.5C4.67157 18 4 18.6716 4 19.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M20 4.5C16.5 5 14 7.8 14 11.5V17.5L16.5 15.5C18.8 14.5 20.5 11.8 20 4.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 11.5L17.5 8.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="truncate font-display text-[1.0625rem] font-extrabold tracking-[-0.02em] text-fg sm:text-[1.125rem]">
            Dominando a Introdução
          </span>
        </button>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.view);
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleSelectNav(item.view)}
                className={cn(
                  'relative rounded-md px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  active
                    ? 'bg-surface-2 font-semibold text-primary'
                    : 'text-fg-muted hover:bg-surface-2/70 hover:text-fg'
                )}
              >
                {item.label}
                {item.view === 'quiz' && hasActiveQuiz && (
                  <span className="sr-only"> (em andamento)</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className="text-fg hover:bg-surface-2"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="text-fg hover:bg-surface-2 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-border bg-surface px-4 pb-4 pt-3 shadow-lg md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Navegação móvel">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.view);
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleSelectNav(item.view)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-md px-3.5 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    active
                      ? 'bg-surface-2 font-semibold text-primary'
                      : 'text-fg hover:bg-surface-2/60'
                  )}
                >
                  <span>{item.label}</span>
                  {item.view === 'quiz' && hasActiveQuiz && (
                    <span className="text-sm font-medium text-primary">Em andamento</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
