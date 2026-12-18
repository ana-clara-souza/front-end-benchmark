'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import { atualizarPerfil, encerrarSessao, lerUsuario, lerUsuarioSalvo, type DadosEditaveis } from '../../../lib/api';

const CAMPOS: { nome: keyof DadosEditaveis; rotulo: string; autoComplete: string }[] = [
  { nome: 'nomeCompleto', rotulo: 'Nome completo', autoComplete: 'name' },
  { nome: 'instituicao', rotulo: 'Instituição', autoComplete: 'organization' },
  { nome: 'laboratorio', rotulo: 'Laboratório', autoComplete: 'off' },
];

export default function Perfil() {
  const router = useRouter();
  const [usuario, setUsuario] = useState(() => lerUsuario(lerUsuarioSalvo()));
  const [form, setForm] = useState<DadosEditaveis>({
    nomeCompleto: usuario.nomeCompleto,
    instituicao: usuario.instituicao,
    laboratorio: usuario.laboratorio,
  });
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const alterado = CAMPOS.some(({ nome }) => form[nome].trim() !== usuario[nome]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSucesso('');
    setErro('');
  };

  const handleDescartar = () => {
    setForm({ nomeCompleto: usuario.nomeCompleto, instituicao: usuario.instituicao, laboratorio: usuario.laboratorio });
    setErro('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSucesso('');
    setErro('');

    const dados: DadosEditaveis = {
      nomeCompleto: form.nomeCompleto.trim(),
      instituicao: form.instituicao.trim(),
      laboratorio: form.laboratorio.trim(),
    };
    const vazio = CAMPOS.find(({ nome }) => !dados[nome]);
    if (vazio) {
      setErro(`Preencha o campo ${vazio.rotulo}.`);
      return;
    }

    setSalvando(true);
    try {
      if ((await atualizarPerfil(usuario.id, dados)) === 'sem-sessao') {
        router.replace('/login');
        return;
      }
      setUsuario((prev) => ({ ...prev, ...dados }));
      setForm(dados);
      setSucesso('Alterações salvas.');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível salvar as alterações.');
    } finally {
      setSalvando(false);
    }
  };

  const faltamDados = !usuario.id || !usuario.emailInstitucional;

  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-column">
      <Navbar />

      <main className="container py-4 flex-grow-1" style={{ maxWidth: '720px' }}>
        <div className="pb-3 mb-4 border-bottom">
          <h1 className="h3 fw-bold text-body-emphasis mb-1">Meu perfil</h1>
          <p className="text-secondary small mb-0">Veja e atualize os dados do seu cadastro.</p>
        </div>

        {faltamDados ? (
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <p className="fw-semibold mb-1">Entre de novo para ver seu perfil</p>
            <p className="text-secondary small mb-3">Seus dados são carregados no login, e este acesso é anterior a essa mudança.</p>
            <button
              type="button"
              className="btn btn-primary fw-semibold align-self-start"
              onClick={() => {
                encerrarSessao();
                router.replace('/login');
              }}
            >
              Ir para o login
            </button>
          </div>
        ) : (
          <>
            <form className="card border-0 shadow-sm rounded-4 p-4 mb-4" onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="emailInstitucional" className="form-label fw-semibold small mb-1">E-mail institucional</label>
                <input
                  id="emailInstitucional"
                  type="email"
                  className="form-control bg-body-secondary"
                  value={usuario.emailInstitucional}
                  aria-describedby="ajuda-email"
                  readOnly
                />
                <div id="ajuda-email" className="form-text">O e-mail identifica sua conta e não pode ser alterado.</div>
              </div>

              {CAMPOS.map(({ nome, rotulo, autoComplete }) => (
                <div className="mb-3" key={nome}>
                  <label htmlFor={nome} className="form-label fw-semibold small mb-1">{rotulo}</label>
                  <input
                    id={nome}
                    name={nome}
                    type="text"
                    className="form-control"
                    autoComplete={autoComplete}
                    value={form[nome]}
                    onChange={handleChange}
                    disabled={salvando}
                    required
                  />
                </div>
              ))}

              <div aria-live="polite">
                {sucesso && <div className="alert alert-success py-2 px-3 small rounded-3">{sucesso}</div>}
                {erro && <div className="alert alert-danger py-2 px-3 small rounded-3">{erro}</div>}
              </div>

              <div className="d-flex flex-wrap gap-2 mt-2">
                <button type="submit" className="btn btn-primary fw-semibold" disabled={!alterado || salvando}>
                  {salvando ? 'Salvando...' : 'Salvar alterações'}
                </button>
                {alterado && !salvando && (
                  <button type="button" className="btn btn-outline-secondary fw-semibold" onClick={handleDescartar}>
                    Descartar
                  </button>
                )}
              </div>
            </form>

            <section className="card border-0 shadow-sm rounded-4 p-4">
              <h2 className="h6 fw-bold mb-1">Senha</h2>
              <p className="text-secondary small mb-3">Para trocar a senha, enviamos um código para o seu e-mail.</p>
              <Link href="/recuperar-senha" className="btn btn-outline-primary fw-semibold align-self-start">
                Alterar senha
              </Link>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
