# Stiebler English Studio

Plataforma de estudo digital baseada nas páginas impressas **8–12** de *Keynote Intermediate Student's Book*. O texto exibido vem de uma transcrição manual dessas páginas. Exercícios, títulos, alternativas e textos de apoio seguem a ordem do livro. A apresentação visual e os campos de resposta são próprios da plataforma.

## Regra de conteúdo

O livro escaneado é a fonte de verdade. Não traduzir, resumir, parafrasear, corrigir ou acrescentar conteúdo do livro em `src/content.js`. Toda alteração nesse arquivo precisa ser conferida na imagem da página correspondente, inclusive pontuação e ordem. Veja [AGENTS.md](AGENTS.md).

As páginas 8–12 estão distribuídas nas folhas 6–8 do PDF. Os recortes em `public/images/` vieram dessas folhas. O PDF completo e as renderizações das páginas não são enviados ao Git.

## Funcionalidades

- 23 exercícios na mesma sequência das cinco páginas impressas, com escrita, seleção, associação, lacunas e ordenação.
- Fotos e infográfico recortados do escaneamento original; clique em uma imagem para ampliá-la.
- Respostas salvas no navegador e exportáveis/importáveis em JSON.
- Reset individual de cada exercício, com recuperação da última operação de reset ou importação.
- Modo de conferência manual: congela uma cópia da resposta original, permite marcar cada parte como correta ou incorreta e guardar notas da correção.
- Layout adaptado a computador e celular.

Os áudios e vídeos pedidos pelo livro não estão hospedados no site. Para essas atividades, use o material da aula. A versão anterior, que continha exercícios adaptados, usava outro espaço de armazenamento local; suas respostas não são apagadas por esta versão.

## Progresso e cópias de segurança

Cada computador guarda as respostas separadamente no navegador, sob a mesma chave usada pela versão anterior (`stiebler-faithful-v1`). Atualizações do site não apagam esse armazenamento. Ficar sem acessar também não define um prazo de expiração. Limpar os dados do site, usar navegação privada ou perder o computador pode apagá-lo.

Use **Download backup** para guardar um arquivo JSON em local seguro, especialmente após uma aula. **Restore from file** recupera respostas e conferências desse arquivo. Antes de um reset ou importação, a plataforma guarda uma cópia local para o botão **Undo last reset / import**. Essa cópia também desaparece se os dados do site forem apagados. O arquivo baixado é o mecanismo de recuperação fora do navegador. Cada pessoa deve manter seus próprios arquivos de backup; não há conta nem sincronização entre computadores.

No **Checking mode**, clique em **Start checking** no exercício. A plataforma preserva uma cópia da tentativa original e bloqueia a edição das respostas enquanto o modo estiver aberto. Marque cada questão ou parte como correta/incorreta e escreva a correção discutida na aula. Não há gabarito automático; exercícios subjetivos são conferidos como um todo. O reset apaga a resposta e a conferência daquele exercício, com possibilidade de desfazer a última operação.

## Executar localmente

Requer Node.js 22 ou mais recente.

```bash
npm ci
npm run dev
```

O site usa Vite e JavaScript, sem servidor. O conteúdo está em `src/content.js`; a interface e a persistência estão em `src/main.js`.

### Refazer os recortes

Com Python, Pillow e Poppler (`pdftoppm`) instalados:

```bash
python -m pip install -r scripts/requirements.txt
python scripts/extract_images.py "Keynote Intermediate Student's Book_2015 -181p.pdf"
```

O script documenta as folhas e coordenadas dos recortes. As páginas renderizadas ficam em `.work/`, ignorada pelo Git.

## Publicação

O workflow `.github/workflows/pages.yml` compila a branch `main` e publica no [GitHub Pages](https://arthur-lzrs.github.io/estudoingles/). O Pages não sincroniza respostas entre dispositivos; use os botões de exportar e importar.
