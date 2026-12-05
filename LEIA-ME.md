# Corrida Já — guia completo

App de corridas próprio, **sem mensalidade de plataforma**: passageiro, motorista e painel do dono no mesmo app.

## Quanto custa
| Item | Custo |
|---|---|
| Servidor e banco de dados (Supabase, plano grátis: até 50 mil usuários ativos/mês) | **R$ 0** |
| Hospedagem do app (Cloudflare Pages) | **R$ 0** |
| Mapas, busca de endereço e rotas (OpenStreetMap) | **R$ 0** |
| Instalação no iPhone pelo Safari | **R$ 0** |
| Google Play (conta de desenvolvedor) | **US$ 25, uma única vez** |
| App Store (opcional, depois) | US$ 99 por ano + Mac ou serviço de compilação |

## O que o app faz
- **Passageiro:** selfie, CPF, telefone, idade (18+); mapa com carros por perto; "Para onde?"; preço estimado; botão flutuante **Iniciar a corrida**; escolhe dinheiro ou PIX; vê foto, nota, carro, cor e placa do motorista e o carro chegando no mapa; avalia; histórico.
- **Motorista:** CNH, RG e CRLV (fotos e números), veículo de até 15 anos, chave PIX; fica online; recebe pedidos com som e vibração; aceita/recusa; abre a rota no Google Maps ou Waze; Cheguei → Iniciar → Finalizar; avalia o passageiro; ganhos do dia; **100% da corrida é dele**.
- **Assinatura semanal:** fundadores (primeiros 20) ganham 90 dias grátis; demais ganham 7 dias; indicação dá 7 dias de bônus; o motorista paga por PIX na sua chave e você libera no painel com um toque.
- **Painel do dono:** visão geral, aprovação de cadastros com documentos, motoristas, passageiros, corridas, assinaturas vencendo (com botão para avisar no WhatsApp) e ajustes de preço (com simulação).
- Menu **Opções**: histórico, revisar cadastro, assinatura, indique e ganhe, suporte, privacidade, sair.

Todos esses números (tarifas, semanal, dias grátis, vagas de fundador, raio) você muda em **Painel → Ajustes**.

---

## Passo 0 — Testar agora (modo demonstração)
Abra o `index.html` publicado (passo 3) **sem** preencher o `config.js`. Aparece "MODO DEMONSTRAÇÃO":
- Aba 1: crie uma conta de **passageiro**.
- Aba 2: crie uma conta de **motorista**.
- Aba 3: entre com **admin@demo.com / 123456** e aprove o motorista.
Os dados ficam só no navegador — é só para ver funcionando.

## Passo 1 — Criar o servidor grátis (Supabase)
1. Crie uma conta em **supabase.com** → **New project** (região *South America (São Paulo)*). Anote a senha do banco.
2. No projeto, abra **SQL Editor → New query**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication → Sign In / Providers → Email**, desligue **Confirm email** (assim a conta é criada na hora). Se preferir manter a confirmação, configure em *URL Configuration* o endereço do seu app como *Site URL*.
4. Em **Project Settings → API**, copie **Project URL** e a chave **anon public** e cole no `config.js`:
   ```js
   SUPABASE_URL: "https://xxxx.supabase.co",
   SUPABASE_ANON_KEY: "eyJhbGciOi..."
   ```
   A chave *anon* é feita para ficar no app — quem protege os dados são as regras do banco. **Nunca** use a chave *service_role* no app.

> Observação: no plano grátis, o Supabase pausa o projeto se ficar **7 dias sem nenhum uso**. Com o app rodando isso não acontece; se pausar, é só reativar no painel.

## Passo 2 — Virar administrador
1. Abra o app publicado, crie **sua** conta e faça o cadastro como passageiro.
2. No Supabase, **SQL Editor**, rode (com o seu e-mail):
   ```sql
   update public.perfis set tipo = 'admin', status = 'aprovado'
   where id = (select id from auth.users where email = 'SEU-EMAIL@exemplo.com');
   ```
3. Feche e abra o app: vai aparecer o **Painel do dono**. Vá em **Ajustes** e preencha cidade, sua chave PIX e WhatsApp de suporte.
   (Para testar como passageiro/motorista, use outras contas de e-mail.)

## Passo 3 — Publicar o app (Cloudflare Pages, grátis)
Recomendo o Cloudflare Pages em vez do GitHub Pages porque o app fica na **raiz** do endereço (`corridaja.pages.dev`) — isso é exigido para o app do Google Play abrir **sem barra de endereço**.
1. No painel do Cloudflare: **Workers & Pages → Criar → Pages → Fazer upload de ativos** (Upload assets).
2. Dê o nome `corridaja` e arraste **a pasta inteira** do app (com `index.html`, `css`, `js`, `icons`, `.well-known` etc.). Clique em **Implantar**.
3. Seu app estará em `https://corridaja.pages.dev`. Para atualizar, faça um novo upload (e aumente a versão em `sw.js`).

*Alternativa GitHub Pages:* funciona para o celular, mas para o Google Play sem barra de endereço o repositório precisa se chamar `SEU-USUARIO.github.io`.

## Passo 4 — Google Play
1. Crie a conta em **play.google.com/console** (US$ 25, uma vez).
   - **Conta de organização (recomendado, você tem CNPJ):** pede o número **D-U-N-S** da empresa (gratuito) e libera publicar direto.
   - **Conta pessoal:** o Google exige um **teste fechado com 12 pessoas por 14 dias** antes de liberar a publicação.
2. Gere o app Android: acesse **pwabuilder.com**, cole `https://corridaja.pages.dev`, clique em **Package for stores → Android → Generate**. Use o ID de pacote `br.com.corridaja.app`.
3. O PWABuilder entrega um `.zip` com:
   - o arquivo **`.aab`** (é ele que vai para o Google Play);
   - a **chave de assinatura** (`signing.keystore` + senhas) — **guarde em lugar seguro**, sem ela você não consegue atualizar o app;
   - um **`assetlinks.json`** — substitua o arquivo `.well-known/assetlinks.json` do app por ele e publique de novo (passo 3). É isso que tira a barra de endereço.
4. No Play Console: **Criar app → Produção (ou Teste fechado) → Enviar o .aab**. Preencha:
   - **Política de privacidade:** `https://corridaja.pages.dev/privacidade.html` (antes, edite os campos entre [colchetes] desse arquivo).
   - **Exclusão de conta:** use o mesmo link (`.../privacidade.html#excluir`).
   - **Segurança dos dados:** declare nome, e-mail, telefone, CPF, fotos, documentos e localização, coletados para funcionamento do app e segurança.
   - Ícone 512×512: `icons/play-store-512.png`. Tire 2 a 4 prints do celular para a página da loja.
5. Envie para revisão (costuma levar de alguns dias a 1 semana na primeira vez).

## Passo 5 — iPhone
- **Agora, grátis:** o passageiro abre o link no **Safari → Compartilhar → Adicionar à Tela de Início**. Abre em tela cheia, com ícone, igual a um app.
- **App Store (quando der lucro):** conta Apple Developer (US$ 99/ano) + o pacote iOS do PWABuilder, que precisa ser compilado num Mac (ou serviço online como Codemagic). A Apple às vezes recusa apps que considera "apenas um site", então vale fazer só depois que o app estiver rodando bem.

## Limitações honestas desta versão
- **Motorista precisa deixar o app aberto na tela** enquanto estiver online (o app mantém a tela ligada). Com o app fechado, ele não recebe pedidos. Notificações com o app fechado ficam para uma próxima versão.
- **Mapas e rotas** usam serviços públicos gratuitos do OpenStreetMap, ótimos para uma cidade pequena. Se o app crescer muito, dá para trocar por um serviço pago com poucas linhas de código.
- **Pagamento da assinatura** é por PIX com liberação manual no painel (sem taxa de intermediário). Cobrança automática (Mercado Pago, por exemplo) pode entrar depois.
- Confira na **prefeitura** se a cidade tem lei para transporte por aplicativo antes de lançar.

## Arquivos
```
index.html            app (todas as telas)
config.js             ← cole aqui os dados do Supabase
css/app.css           visual (preto, azul-marinho, verde neon)
js/app.js             telas e regras do app
js/api-supabase.js    conexão com o servidor
js/api-demo.js        modo demonstração
supabase/schema.sql   ← cole no SQL Editor do Supabase
privacidade.html      política de privacidade (edite os [campos])
manifest.webmanifest, sw.js, icons/   instalação como app
.well-known/assetlinks.json           ← substituir pelo do PWABuilder
```
