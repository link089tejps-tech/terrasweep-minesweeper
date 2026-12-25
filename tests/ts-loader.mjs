import { register } from 'node:module';

register(
  'data:text/javascript,' +
    encodeURIComponent(`
      import { existsSync } from 'node:fs';
      import { fileURLToPath, pathToFileURL } from 'node:url';
      import path from 'node:path';

      export async function resolve(specifier, context, nextResolve) {
        if ((specifier.startsWith('./') || specifier.startsWith('../')) && !path.extname(specifier)) {
          const parentDir = path.dirname(fileURLToPath(context.parentURL));
          const candidateTs = path.resolve(parentDir, specifier + '.ts');
          if (existsSync(candidateTs)) {
            return nextResolve(pathToFileURL(candidateTs).href, context);
          }
          const candidateIndex = path.resolve(parentDir, specifier, 'index.ts');
          if (existsSync(candidateIndex)) {
            return nextResolve(pathToFileURL(candidateIndex).href, context);
          }
        }
        return nextResolve(specifier, context);
      }
    `)
);
