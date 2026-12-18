'use client';

import { useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { assinarSessao, temToken } from '../lib/api';
import ilustracao from '../public/imagem2.png';
import './home.css';

const PERGUNTAS = [
  ['Qual modelo ocupa menos memória?', 'Pico de memória durante a execução, por modelo e dataset.'],
  ['Qual responde mais rápido?', 'Tempo de inferência e número de inferências por segundo em cada aparelho.'],
  ['Quanto ele acerta?', 'Acurácia, precisão, recall e F1 de cada experimento.'],
  ['Em quais classes ele erra mais?', 'Mapa de F1 por classe, para achar os pontos fracos.'],
  ['Vale perder acurácia para ganhar velocidade?', 'Gráfico de Pareto, que cruza acurácia e tempo de inferência.'],
];

const PASSOS = [
  ['Crie um experimento', 'O sistema gera uma chave que identifica o seu teste.'],
  ['Envie os resultados', 'O aplicativo no celular e os seus scripts enviam as medições usando essa chave.'],
  ['Escolha o que comparar', 'Selecione experimentos, dispositivo e os gráficos que quer ver.'],
  ['Analise e baixe', 'Veja os gráficos lado a lado e exporte imagens ou os dados brutos.'],
];

export default function Home() {
  const logado = useSyncExternalStore(assinarSessao, temToken, () => false);

  const acoes = logado ? (
    <Link href="/experimentos" className="home-botao">Abrir meus experimentos</Link>
  ) : (
    <>
      <Link href="/cadastro" className="home-botao">Criar conta</Link>
      <Link href="/login" className="home-botao home-botao-claro">Entrar</Link>
    </>
  );

  return (
    <div className="home">
      <header className="home-topo">
        <Link href="/" className="home-marca">Benchmark Web</Link>
        <nav className="home-topo-links" aria-label="Navegação da página inicial">
          <a href="#respostas" className="home-ancora">O que você descobre</a>
          <a href="#como-funciona" className="home-ancora">Como funciona</a>
          <Link href={logado ? '/experimentos' : '/login'} className="home-entrar">
            {logado ? 'Meus experimentos' : 'Entrar'}
          </Link>
        </nav>
      </header>

      <main>
        <section className="home-abertura">
          <div className="home-abertura-texto">
            <h1>Descubra qual modelo de visão roda melhor no celular</h1>
            <p>
              O Benchmark Web reúne os testes dos seus modelos de visão computacional em dispositivos móveis e
              compara memória, velocidade e acerto em um só lugar.
            </p>
            <div className="home-acoes">{acoes}</div>
          </div>
          <Image src={ilustracao} alt="" className="home-ilustracao" priority sizes="(max-width: 899px) 100vw, 55vw" />
        </section>

        <section id="respostas" className="home-respostas">
          <h2>O que você descobre</h2>
          <dl>
            {PERGUNTAS.map(([pergunta, resposta]) => (
              <div key={pergunta}>
                <dt>{pergunta}</dt>
                <dd>{resposta}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="como-funciona" className="home-passos">
          <h2>Como funciona</h2>
          <ol>
            {PASSOS.map(([titulo, descricao]) => (
              <li key={titulo}>
                <h3>{titulo}</h3>
                <p>{descricao}</p>
              </li>
            ))}
          </ol>
          <div className="home-acoes">{acoes}</div>
        </section>
      </main>

      <footer className="home-rodape">Benchmark Web: comparação de modelos de visão computacional em dispositivos móveis.</footer>
    </div>
  );
}
