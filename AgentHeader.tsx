import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(projectRoot, 'dist/index.html');
const destinations = [
	resolve(projectRoot, 'dist/ziggy-mobile.html'),
	resolve(projectRoot, 'public/ziggy-mobile.html'),
];

for (const destination of destinations) {
	await mkdir(dirname(destination), { recursive: true });
	await copyFile(source, destination);
}
console.log(`Published downloadable mobile build: ${destinations[0]}`);