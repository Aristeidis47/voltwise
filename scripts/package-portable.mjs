import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Package the Vite build as one offline document, runnable via file://.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = process.argv[2] ? resolve(process.argv[2]) : resolve(root, 'artifacts/portable');
let html = await readFile(resolve(root, 'dist/index.html'), 'utf8');
const script = html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/);
const style = html.match(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/);
if (!script || !style) throw new Error('Expected one Vite JS bundle and stylesheet');
const js = await readFile(resolve(root, 'dist', script[1].replace(/^\//, '')), 'utf8');
const css = await readFile(resolve(root, 'dist', style[1].replace(/^\//, '')), 'utf8');
html = html.replace(script[0], () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`);
html = html.replace(style[0], () => `<style>${css}</style>`);
const icon = await readFile(resolve(root, 'dist/favicon.svg'));
html = html.replace(/href="(?:\.\/|\/)?favicon\.svg"/, `href="data:image/svg+xml;base64,${icon.toString('base64')}"`);
await mkdir(output, { recursive: true });
await writeFile(resolve(output, 'VoltWise.html'), html);
await writeFile(resolve(output, 'ΔΙΑΒΑΣΕ-ΜΕ.txt'), `VoltWise V2 — Διαδραστικό εκπαιδευτικό mockup\n\nΆνοιξε το VoltWise.html με Chrome ή Edge. Αρκεί αυτό το αρχείο. Η εφαρμογή λειτουργεί offline, χωρίς εγκατάσταση ή εντολές.\n\nΟι πάροχοι, τα προγράμματα και οι τιμές είναι φανταστικά. Η ανανέωση της σελίδας ξεκινά νέα συνεδρία.\n`, 'utf8');
console.log(resolve(output, 'VoltWise.html'));
