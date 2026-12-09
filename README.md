# Stiebler English Studio

Protótipo de plataforma de estudo digital, inspirado nas **páginas impressas 8–12** da unidade 1 de *Keynote Intermediate Student's Book*. São as cinco primeiras páginas com atividades: o início do PDF contém capa e sumário.

O conteúdo foi revisado visualmente no escaneamento e reescrito para uma experiência digital. A plataforma não mostra o PDF, não faz OCR no navegador e não publica fotografias ou páginas da editora. O escaneamento original permanece apenas no dispositivo local.

Toda a interface de estudo, incluindo instruções, definições, alternativas e mensagens de feedback, está em inglês.

## O que funciona

- Cinco lições e 28 atividades: múltipla escolha, associação de palavras, lacunas, ordenação e escrita livre.
- Correção imediata onde há resposta objetiva e revisão livre para áudio, vídeo e produção pessoal.
- Progresso e respostas salvos automaticamente no `localStorage` do navegador.
- Exportação e importação de respostas em JSON para trocar de dispositivo.
- Layout responsivo para computador e celular.

Atividades ligadas à palestra e à entrevista são marcadas como dependentes do vídeo/áudio da aula. A plataforma não contém esses arquivos nem inventa uma avaliação automática da produção oral ou das respostas abertas.

## Desenvolvimento

Requer Node.js 22 ou posterior.

```bash
npm ci
npm run dev
```

O projeto usa Vite e JavaScript sem backend. A lista de lições fica em [`src/content.js`](src/content.js); os componentes e a persistência, em [`src/main.js`](src/main.js). Para adicionar outra página do livro, crie uma nova entrada no array `lessons` e revise manualmente os dados do escaneamento antes de publicar.

## Publicação

O workflow em `.github/workflows/pages.yml` compila e publica a branch `main` no GitHub Pages. URL: <https://arthur-lzrs.github.io/estudoingles/>.

O repositório ignora `*.pdf` e `.work/`. Não faça commit do livro original, das imagens renderizadas ou de respostas pessoais. O GitHub Pages não sincroniza as respostas; use os botões de exportar e importar quando necessário.
