# Third-party software

Keepsake uses the pinned versions recorded in package-lock.json:

- Tesseract.js: https://github.com/naptha/tesseract.js — Apache-2.0.
- Tesseract.js-core: https://github.com/naptha/tesseract.js-core — Apache-2.0, plus upstream Tesseract/Leptonica notices.
- English trained data: https://github.com/naptha/tessdata — upstream Tesseract training data, Apache-2.0.
- Playwright (development/test only): https://github.com/microsoft/playwright — Apache-2.0.

The build copies the OCR packages' available license files to `dist/vendor/licenses/` and includes the OCR core package's upstream files. Package source metadata and license files remain available in node_modules after npm ci.
