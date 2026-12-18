'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { assinarSessao, encerrarSessao, lerUsuario, lerUsuarioSalvo } from '../lib/api';

interface NavbarProps {
  userName?: string;
  initials?: string;
}

const LINKS = [
  { href: '/experimentos', texto: 'Experimentos' },
  { href: '/filtros', texto: 'Filtros' },
  { href: '/dashboard', texto: 'Gráficos' },
];

export default function Navbar({}: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const salvo = useSyncExternalStore(assinarSessao, lerUsuarioSalvo, () => null);
  const [menuAberto, setMenuAberto] = useState(false);

  const userName = lerUsuario(salvo).nomeCompleto || 'Usuário';
  const partes = userName.trim().split(/\s+/);
  const initials = (partes[0].charAt(0) + (partes.length > 1 ? partes[partes.length - 1].charAt(0) : '')).toUpperCase();

  useEffect(() => {
    if (!menuAberto) return;
    const fecharComEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuAberto(false);
    };
    window.addEventListener('keydown', fecharComEsc);
    return () => window.removeEventListener('keydown', fecharComEsc);
  }, [menuAberto]);

  const handleLogout = () => {
    encerrarSessao();
    router.push('/login');
  };

  const navegacao = LINKS.map(({ href, texto }) => (
    <Link
      key={href}
      href={href}
      className="app-nav-link"
      aria-current={pathname === href ? 'page' : undefined}
      onClick={() => setMenuAberto(false)}
    >
      {texto}
    </Link>
  ));

  return (
    <nav className="app-navbar" aria-label="Navegação principal">
      <div className="app-navbar-inner">
        <Link href="/filtros" className="app-logo">
          Benchmark Web
        </Link>

        <div className="app-navbar-links">{navegacao}</div>

        <div className="app-navbar-user dropdown">
          <button type="button" className="app-user-button" data-bs-toggle="dropdown" aria-expanded="false">
            <span className="app-user-avatar" aria-hidden="true">{initials}</span>
            <span className="app-user-name">{userName}</span>
          </button>
          <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2">
            <li><Link href="/perfil" className="dropdown-item">Meu perfil</Link></li>
            <li><Link href="/" className="dropdown-item">Sobre o sistema</Link></li>
            <li><hr className="dropdown-divider" /></li>
            <li>
              <button type="button" className="dropdown-item text-danger fw-semibold" onClick={handleLogout}>
                Sair
              </button>
            </li>
          </ul>
        </div>

        <button
          type="button"
          className="app-menu-button"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          aria-controls="menu-mobile"
          onClick={() => setMenuAberto((aberto) => !aberto)}
        >
          <i className={`bi ${menuAberto ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true"></i>
        </button>
      </div>

      <div id="menu-mobile" className={`app-mobile-menu ${menuAberto ? 'is-open' : ''}`}>
        {navegacao}
        <div className="app-mobile-user">
          <span className="app-user-avatar" aria-hidden="true">{initials}</span>
          <span className="app-user-name">{userName}</span>
        </div>
        <Link
          href="/perfil"
          className="app-nav-link"
          aria-current={pathname === '/perfil' ? 'page' : undefined}
          onClick={() => setMenuAberto(false)}
        >
          Meu perfil
        </Link>
        <Link href="/" className="app-nav-link">Sobre o sistema</Link>
        <button type="button" className="app-nav-link app-nav-sair" onClick={handleLogout}>Sair</button>
      </div>
    </nav>
  );
}
