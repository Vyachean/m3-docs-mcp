import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = path.resolve(process.argv[2] ?? path.join(repositoryRoot, 'release-package'));
const source = JSON.parse(await readFile(path.join(repositoryRoot, 'package.json'), 'utf8'));

if (!Array.isArray(source.files) || source.files.length === 0) {
  throw new Error('package.json must define the runtime package file list');
}

const releasePackage = { ...source };
delete releasePackage.scripts;
delete releasePackage.devDependencies;
delete releasePackage.files;

if (releasePackage.bin?.['m3-docs-mcp'] !== 'dist/index.js') {
  throw new Error('Expected the m3-docs-mcp binary to point to dist/index.js');
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });
for (const entry of source.files) {
  await cp(path.join(repositoryRoot, entry), path.join(outputDirectory, entry), { recursive: true });
}
await writeFile(path.join(outputDirectory, 'package.json'), `${JSON.stringify(releasePackage, null, 2)}\n`);

const produced = JSON.parse(await readFile(path.join(outputDirectory, 'package.json'), 'utf8'));
if (produced.scripts || produced.devDependencies || produced.bin?.['m3-docs-mcp'] !== 'dist/index.js') {
  throw new Error('Generated release package contains build-time metadata or an invalid executable');
}

console.log(`Prepared runtime package at ${outputDirectory}`);
