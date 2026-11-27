import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
// Resolve the same extensionless local TS imports that Next.js resolves.
registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('.') && context.parentURL) {
    const candidate = new URL(specifier + '.ts', context.parentURL);
    if (existsSync(fileURLToPath(candidate))) return nextResolve(candidate.href, context);
  }
  if (specifier.startsWith('@/')) return nextResolve(pathToFileURL(process.cwd() + '/' + specifier.slice(2) + '.ts').href, context);
  return nextResolve(specifier, context);
} });
