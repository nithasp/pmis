import express, { NextFunction, Request, Response, Router } from 'express';
import helmet from 'helmet';
import path from 'path';

export const DOCS_PATH = '/docs';
export const SPEC_PATH = '/openapi.yaml';

const ROOT = path.resolve(__dirname, '..', '..');
const SWAGGER_UI_CDN = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14';

// Swagger UI loads from a CDN, which the API's own policy blocks. It gets one of its own, on this page only.
const docsCsp = helmet.contentSecurityPolicy({
  useDefaults: false,
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
    styleSrc: ["'self'", 'https://cdn.jsdelivr.net', "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'https://cdn.jsdelivr.net'],
    fontSrc: ["'self'", 'data:'],
    connectSrc: ["'self'"],
    objectSrc: ["'none'"],
    frameAncestors: ["'self'"],
    baseUri: ["'self'"],
  },
});

const DOCS_PAGE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>PMIS API Reference</title>
    <link rel="stylesheet" href="${SWAGGER_UI_CDN}/swagger-ui.css" />
    <link rel="stylesheet" href="${DOCS_PATH}/theme.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="${SWAGGER_UI_CDN}/swagger-ui-bundle.js" crossorigin></script>
    <script src="${DOCS_PATH}/init.js"></script>
  </body>
</html>
`;

const router = Router();

router.get(SPEC_PATH, (_req: Request, res: Response, next: NextFunction) => {
  res.type('application/yaml').sendFile('openapi.yaml', { root: ROOT, maxAge: 0 }, (err) => {
    if (err) next(err);
  });
});
router.get(DOCS_PATH, docsCsp, (_req: Request, res: Response) => {
  res.type('html').send(DOCS_PAGE);
});
router.use(DOCS_PATH, express.static(path.join(ROOT, 'public', 'docs'), { index: false, maxAge: '5m' }));

export default router;
