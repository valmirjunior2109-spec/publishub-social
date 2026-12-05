# Publishub · posts automáticos no Instagram e no X

Publica carrosséis agendados no Instagram (prioridade) e no X. Roda sozinho de hora em hora no GitHub Actions, sem depender do seu computador.

## Como funciona

| Pasta | O que tem |
| --- | --- |
| `posts/` | Um arquivo `.json` por post: data, status, slides, legenda do Instagram, texto do X e a estratégia |
| `media/` | As artes (1080 × 1350) geradas por `npm run render` a partir dos slides |
| `design/slide.html` | O layout dos slides, com as cores e fontes da marca |
| `state/published.json` | O que já foi publicado; impede que um post saia duas vezes |

Um post só é publicado com `"status": "approved"`, quando chega o `publishAt` e se não tiver mais de 24 h de atraso.

## Calendário (horário de Nova York, 12h, ou 11h nos sábados)

| Data | Post | Papel no funil |
| --- | --- | --- |
| Dom 6/12 | 01 · Your AI agent said "Done." | Consciência do problema |
| Ter 8/12 | 02 · 7 checks before you deploy | Conteúdo salvável |
| Qui 10/12 | 03 · "Now test it." is not a test | Ponto de vista da marca |
| Sáb 12/12 | 04 · How Publishub Check works | Demonstração do produto |
| Seg 14/12 | 05 · It worked in the preview | Educativo técnico |
| Qua 16/12 | 06 · Founding Customers (10 vagas) | Conversão |
| Sex 18/12 | 07 · stillworks open source | Credibilidade com devs |

## Configuração (uma vez)

### 1. Instagram
1. A conta precisa ser **Profissional** (Configurações → Tipo de conta → Empresa ou Criador de conteúdo).
2. Em [developers.facebook.com](https://developers.facebook.com/apps), crie um app do tipo **Empresa** e adicione o produto **Instagram** → "API setup with Instagram login".
3. Em "Generate access tokens", adicione a sua conta do Instagram e gere o token. Ele já vem com validade de 60 dias.
4. Anote o **ID da conta** (aparece ao lado do nome) e o **token**.

Com o app em modo de desenvolvimento, você pode publicar na sua própria conta sem passar pela revisão da Meta.

O token vence em 60 dias. Antes disso, rode `npm run ig:refresh-token` e troque o segredo `IG_ACCESS_TOKEN`.

### 2. X (opcional)
Em [developer.x.com](https://developer.x.com), crie um app com permissão **Read and Write** e gere as chaves de usuário (API Key/Secret e Access Token/Secret). Para não publicar no X, tire `"x"` de `platforms` nos posts.

### 3. GitHub
1. Crie um repositório **público** e envie esta pasta. O Instagram baixa as imagens por URL, e o repositório público serve as artes pelo `raw.githubusercontent.com`. Nenhum segredo vai para o código.
2. Em Settings → Secrets and variables → Actions, crie `IG_USER_ID`, `IG_ACCESS_TOKEN` e, se usar o X, `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN` e `X_ACCESS_SECRET`.
3. Em Actions → "Publicar posts agendados" → Run workflow, marque "Só simular" para testar.

## Comandos

```sh
npm run render                          # gera as artes de todos os posts
npm run validate                        # confere limites, datas e artes
npm run dry-run                         # mostra o que sairia agora
node src/index.js --post 01 --now       # publica um post agora (precisa do .env)
```

## Criar um post novo

Copie um arquivo de `posts/`, mude o nome (ele define a ordem e a pasta das artes), os slides, a legenda e a data. Depois rode `npm run render` e `npm run validate`, e envie para o GitHub.

Tipos de slide: `cover`, `text`, `list`, `code`, `cta`. No texto, `*assim*` fica em índigo, `**assim**` em negrito, `` `assim` `` em fonte de código e `~assim~` riscado.
