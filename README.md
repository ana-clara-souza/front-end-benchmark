
## Executar com Docker Compose

O serviço `app` reúne o front, as rotas da API e o job de arquivamento. O serviço
`mongo` usa um volume persistente e não publica a porta do banco no host.

1. Se ainda não tiver um arquivo de configuração, execute `cp -n .env.example .env`.
2. Preencha `JWT_SECRET` com uma chave privada gerada por `openssl rand -hex 32`.
3. Confira `MONGO_URI` antes de iniciar. Para usar o banco vazio do Compose,
   defina `MONGO_URI=mongodb://mongo:27017`. Uma URI externa no `.env` tem
   prioridade. O job de arquivamento roda ao iniciar e à meia-noite de São Paulo.
4. Execute `docker compose up -d --build --wait` e abra http://localhost:3000.

Para testar com um banco separado sem alterar seu `.env`, use
`MONGO_URI=mongodb://mongo:27017 docker compose up -d --build --wait`.
Contas e experimentos externos não são copiados para o banco local.

Consulte os logs com `docker compose logs -f app`. Para parar sem apagar os dados,
use `docker compose down`. Depois de editar o `.env`, rode `docker compose up -d`.

A porta publicada é definida por `APP_PORT`. No celular, use o IP do servidor na
rede em vez de localhost. Ajuste `API_URL` para os links de e-mail e
`CORS_ALLOWED_ORIGINS` para as origens web. Use HTTPS para acesso pela internet.

O Dockerfile instala as dependências Node.js com `npm ci`. O arquivo
`requirements.txt` é opcional e atende somente ao código Python de referência.
