// Writes docs/BACKLOG.md from the backlog board's cards (tools/lib/backlog.ts).
//
//   npm run backlog:copy -- <file>
//
// <file> is what db_list saved with as_file: true (collection "cards", limit 1000).
import fs from 'node:fs';
import { backlogPage, parseCards } from './lib/backlog';

const [file] = process.argv.slice(2);
if (!file) throw new Error('Usage: npm run backlog:copy -- <file saved by db_list>');
const cards = parseCards(fs.readFileSync(file, 'utf8'));
if (!cards.length) throw new Error(`No cards in ${file}; docs/BACKLOG.md is unchanged.`);
fs.writeFileSync('docs/BACKLOG.md', backlogPage(cards, new Date().toISOString().slice(0, 10)));
console.log(`docs/BACKLOG.md: ${cards.length} cards`);
