# Content fidelity rule

This project is a digital study edition of the user's scanned English textbook. The textbook is the source of truth.

- Transcribe source text exactly as printed: wording, punctuation, capitalization, labels, exercise numbering and sequence. Do not translate, paraphrase, simplify, summarize or invent textbook content.
- Keep the order of source blocks and exercises within each printed page. Interactions and visual layout may change, but they must not change the source wording or omit source material.
- Store textbook content in `src/content.js`. Keep interface labels and answer controls in `src/main.js` so original text cannot be mixed with new instructional copy.
- Verify each new or edited source block against a rendered image of the corresponding PDF page before publishing. OCR may be used as a draft only; it is not an authority.
- Use crops from the original scan for important images. Do not regenerate or retouch them in a way that changes their content. Record PDF sheet and crop coordinates for reproducibility.
- If any source text is illegible or its punctuation cannot be confirmed, stop that block and request a clearer scan or the user's transcription. Never guess.
- The first five implemented pages are printed pages 8–12, found on PDF sheets 6–8. The local PDF and full page renders stay out of Git.
