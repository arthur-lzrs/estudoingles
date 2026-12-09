# Meu caderno de inglês

Plataforma pessoal para estudar com o **Keynote Intermediate Student's Book** escaneado. A aplicação mostra o PDF original e deixa você adicionar respostas escritas, marcas de caneta, destaques, linhas para ligar itens e marcas de seleção. Também oferece OCR em inglês, busca nas folhas transcritas e exportação/importação das anotações.

## Decisões de arquitetura

- **GitHub Pages + Vite**: site estático gratuito, sem servidor ou conta adicional. O caminho relativo de `vite.config.js` permite publicar em um repositório de projeto.
- **PDF.js**: renderiza as páginas do arquivo original, preservando fotos, diagramação e todos os tipos de exercício.
- **Tesseract.js**: OCR local no navegador, por folha ou para o livro inteiro. A primeira execução baixa o motor e os dados de inglês; mantenha a aba aberta no processamento em lote.
- **IndexedDB**: guarda PDF, respostas, marcas e OCR neste navegador. O botão de backup exporta respostas e transcrições em JSON; o PDF deve ser guardado separadamente.

O PDF original **não está incluído no site publicado**. Isso evita expor material protegido por direitos autorais e uma credencial que aparece na digitalização. Importar o arquivo pelo navegador basta para usar as imagens do livro. O projeto é independente, para estudo pessoal, sem afiliação com a editora.

## Rodar localmente

Requer Node.js 22 ou mais recente.

```bash
npm ci
npm run dev
```

Abra o endereço local mostrado pelo Vite e selecione o PDF na primeira visita. O arquivo fica salvo somente no navegador utilizado. Caso o navegador não conceda espaço suficiente, você poderá reimportá-lo a cada visita.

### PDF escaneado deste projeto

O escaneamento original usa camadas que o PDF.js pode mostrar de forma incompleta. Gere uma cópia simplificada para importar no site:

```bash
python scripts/normalize_pdf.py "Keynote Intermediate Student's Book_2015 -181p.pdf" "Keynote-estudo.pdf"
```

O script requer Python, `pypdf`, `reportlab` e Poppler (`pdftoppm`). A cópia mantém as páginas visuais, incluindo fotografias e exercícios, mas não cria texto pesquisável: use o OCR dentro da plataforma. O arquivo gerado é ignorado pelo Git e deve ficar somente no seu dispositivo.

## Publicar no GitHub Pages

1. Crie um repositório GitHub e envie este código para a branch `main`. **Não envie o PDF.**
2. Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions**.
3. O workflow `.github/workflows/pages.yml` instalará as dependências, compilará e publicará o site.
4. Abra a URL indicada pela implantação e importe o PDF no navegador que usará nas aulas.

O Pages não sincroniza dados entre dispositivos. Para mudar de computador, exporte um backup JSON no dispositivo antigo, importe o PDF no novo e use **⋯ → Importar backup**. O OCR pode conter erros; revise a aba **Texto OCR** e corrija o que precisar. A detecção de tipos de atividade é uma indicação baseada no texto reconhecido, não uma conversão perfeita de cada exercício em formulário estruturado.

## Atalhos e privacidade

- Setas esquerda/direita: navegar entre folhas quando o foco não estiver em um campo.
- **Resposta**: clique sobre uma lacuna ou área livre e digite; remova com ×.
- **Ligar**: arraste entre dois itens; **Marcar**: clique numa alternativa.
- **Desfazer**: remove a última marca desenhada. Respostas escritas são removidas individualmente.
- **◧ / ◨**: amplia a página esquerda ou direita do livro, especialmente útil no celular. **▣** mostra a folha inteira.
- **Exportar backup**: gera JSON com anotações e textos OCR, sem o PDF.

O OCR é feito no dispositivo. Dependendo da versão do Tesseract.js, arquivos do motor e do idioma podem vir de um CDN. O livro e as respostas não são enviados para um servidor da aplicação.
