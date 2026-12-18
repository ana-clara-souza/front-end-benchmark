'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import styles from './confirmacao.module.css';

const estados = {
  carregando: ['Verificando seu e-mail…', 'Estamos conferindo o link de confirmação.', 'envelope'],
  sucesso: ['E-mail confirmado!', 'Sua conta está ativa. Entre para criar experimentos e acompanhar seus resultados.', 'check-lg'],
  expirado: ['O link expirou', 'Tente entrar com seu e-mail e senha e selecione “Reenviar e-mail de confirmação”.', 'clock-history'],
  invalido: ['Link inválido ou já usado', 'Se já confirmou seu e-mail, entre na sua conta. Caso contrário, solicite outro link ao tentar entrar.', 'envelope-exclamation'],
  erro: ['Não foi possível confirmar', 'Houve uma falha de conexão com o servidor. Tente novamente em instantes.', 'cloud-slash'],
} as const;

export default function ConfirmarEmail() {
  const [estado, setEstado] = useState<keyof typeof estados>('carregando');
  const [titulo, mensagem, icone] = estados[estado];
  const iniciado = useRef(false);

  async function confirmar() {
    const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
    if (!token) return setEstado('invalido');
    setEstado('carregando');
    try {
      const response = await fetch('/api/auth/verify-email?' + new URLSearchParams({ token }), {
        cache: 'no-store',
      });
      const data = await response.json();
      if (response.ok) setEstado('sucesso');
      else if (response.status === 400) setEstado(data.code === 'EXPIRED' ? 'expirado' : 'invalido');
      else return setEstado('erro');
      window.history.replaceState(window.history.state, '', window.location.pathname);
    } catch {
      setEstado('erro');
    }
  }

  useEffect(() => {
    // O link é de uso único, inclusive no modo estrito do React.
    if (iniciado.current) return;
    iniciado.current = true;
    void confirmar();
  }, []);

  return (
    <main className={styles.fundo}>
      <Link href="/" className={styles.marca}>Benchmark Web</Link>
      <section className={styles.painel} aria-live="polite">
        <div className={styles.selo} data-estado={estado} aria-hidden="true">
          <i className={'bi bi-' + icone} />
        </div>
        <h1>{titulo}</h1>
        <p>{mensagem}</p>
        {estado === 'carregando' ? <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" /> :
          estado === 'erro' ? <button onClick={confirmar}>Tentar novamente</button> :
          <Link href="/login">Ir para o login <i className="bi bi-arrow-right ms-2" aria-hidden="true" /></Link>}
      </section>
    </main>
  );
}
