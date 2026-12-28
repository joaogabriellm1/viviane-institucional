# Viviane Parreira — Advocacia

Site Astro em português, implementado a partir da exportação Framelink fornecida. Inclui início, sobre, serviços, blog, artigo, contato e trabalhe conosco, com layouts responsivos e painel Sveltia CMS.

## Desenvolvimento

Use Node.js 22.23.4 ou superior.

```bash
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

A URL local padrão é `http://localhost:4321`. Para gerar URLs canônicas e sitemap de produção, defina `SITE_URL` com o domínio público antes do build. A saída fica em `dist/client` e `dist/server`, com o endpoint de candidaturas executado no Cloudflare Workers.

## Painel de conteúdo

Abra [o painel](https://viviane.criativiarte.com.br/admin/). O Sveltia CMS edita conteúdo institucional, publicações, autores, tags, WhatsApp, política de privacidade e scripts no repositório `criativiarte/viviane-institucional`, branch `main`. As alterações geram commits e acionam a publicação.

### Login com usuário e senha

O painel usa token do GitHub enquanto `CMS_ADDITIONS_URL` estiver vazio. Para ativar o login do Sveltia CMS Additions:

1. No CMS de um site já conectado ao [Worker Additions da Criativiarte](https://auth.criativiarte.workers.dev/), selecione **Use Admin Secret** e use **Manage Other Sites** para cadastrar o site Viviane. Copie a URL pública do cadastro.
2. Nas configurações de build do Worker, crie `CMS_ADDITIONS_URL` com essa URL, no formato `https://auth.criativiarte.workers.dev/t/ID`. Para desenvolvimento, use a mesma variável no `.env` local.
3. Execute um novo build no Cloudflare. Abra o painel publicado e conclua o assistente do Additions para criar o primeiro administrador e conectar o GitHub ao repositório `criativiarte/viviane-institucional`.

O segredo de administração e as senhas não devem ser colocados no repositório. A configuração do painel fica em `src/cms/config.yml` e é disponibilizada em `/admin/config.yml` no build.

### Templates e skill

A base CMS foi adaptada do [Astro Starter](https://github.com/criativiarte/astro-starter) (`8c9b131`). A validação usa o padrão do [repositório de workflows](https://github.com/criativiarte/workflows) (`8fe4824`). A skill [Build Astro](https://github.com/criativiarte/build-astro-skill) (`5973d89`) está instalada em `.agents/skills/build-astro/`.

O conteúdo institucional está em `src/content/site-content.json`. Publicações ficam em Markdown em `src/content/posts/`. O conteúdo inicial reproduz a notícia do design. Enquanto houver uma única publicação, alguns cartões a repetem para reproduzir a composição do Figma. Ao cadastrar outras, as listagens passam a utilizá-las.

## Candidaturas e privacidade

O formulário valida os campos e aceita PDF de até 5 MB. Configure `SMTP_HOST`, `SMTP_PORT` (587 por padrão, ou 465 para TLS direto), `SMTP_USER`, `SMTP_PASSWORD` e `SMTP_FROM` como variáveis ou segredos do Worker. Use `wrangler secret put` para as credenciais. Sem `CONTACT_TO`, o destinatário é o e-mail cadastrado no conteúdo institucional. Sem configuração SMTP, o endpoint retorna indisponibilidade. O limite de tentativas usa o serviço de rate limiting do Worker.

A página de privacidade inicial informa quais dados são enviados. Preencha e revise a política no CMS antes da publicação definitiva, incluindo os dados reais de retenção, compartilhamento e hospedagem. Scripts cadastrados aguardam consentimento.

## Integração contínua e publicação

O workflow `.github/workflows/astro.yml` verifica o projeto em pushes e pull requests. O Worker `viviane-institucional` é configurado em `wrangler.jsonc`. Para publicar localmente, execute `npm run deploy` com Wrangler autenticado.

Para publicação automática, conecte o repositório `criativiarte/viviane-institucional` ao Worker em **Settings → Builds**, usando a branch `main`, o comando de build `npm run build` e o comando de implantação `npx wrangler deploy`.

O endereço atual do domínio próprio permanece na hospedagem anterior até que a zona DNS esteja disponível na conta Cloudflare e o domínio seja associado ao Worker. Nunca inclua chaves privadas ou arquivos de ambiente no Git.
## Design

As imagens foram extraídas do pacote fornecido e otimizadas em WebP. Os logotipos e ícones vetoriais estão em `public/brand/`. O pacote bruto do Figma permanece fora do Git. O vídeo do lançamento está em `public/videos/`. Os arquivos dos diplomas não foram fornecidos e os controles apresentam os detalhes disponíveis em diálogos. Os perfis sociais foram associados aos nomes exibidos no design e devem ser conferidos antes da publicação.

## Organização dos componentes

As rotas em `src/pages/` compõem o layout e as seções de cada página. Os componentes de seção ficam em `src/components/sections/`, organizados por área do site.

- `layout/Container.astro` aplica a largura e as margens do conteúdo. A propriedade `as` permite usar `div`, `section` ou `article`.
- `layout/Section.astro` cria uma seção com espaçamento e aceita os tons `light`, `cream` e `dark`. Use um `Container` dentro dela para alinhar o conteúdo.
- `layout/SectionHeading.astro` reúne títulos de seção com links de ação.
- `overlay/Dialog.astro` fornece o diálogo nativo. Um botão com `data-dialog-open` apontando para o ID abre o diálogo.
- Os estilos específicos permanecem nos componentes. Os estilos e tokens compartilhados ficam em `src/styles/global.css`.

Os componentes recebem os dados editoriais por propriedades tipadas. O painel e os arquivos de conteúdo continuam usando os mesmos campos.
