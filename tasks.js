'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const FILE = process.env.TASKS_FILE || path.join(os.homedir(), '.tasks-cli.json');
const PRI = { high: 1, med: 2, low: 3 };
function load(file = FILE) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { next: 1, tasks: [] }; } }
function save(db, file = FILE) { fs.writeFileSync(file, JSON.stringify(db, null, 2)); }
function add(db, title, opts = {}) {
  title = String(title || '').trim(); if (!title) throw new Error('Task title is required');
  const priority = opts.priority || 'med'; if (!PRI[priority]) throw new Error('Priority must be high, med or low');
  if (opts.due && !/^\d{4}-\d{2}-\d{2}$/.test(opts.due)) throw new Error('Due date must look like 2026-12-31');
  const t = { id: db.next++, title, priority, due: opts.due || null, done: false, created: new Date().toISOString().slice(0, 10) };
  db.tasks.push(t); return t;
}
function find(db, id) { const t = db.tasks.find((x) => x.id === Number(id)); if (!t) throw new Error('No task with id ' + id); return t; }
function done(db, id) { const t = find(db, id); if (t.done) throw new Error('Task ' + id + ' is already done'); t.done = true; return t; }
function remove(db, id) { const t = find(db, id); db.tasks = db.tasks.filter((x) => x !== t); return t; }
function list(db, opts = {}, today = new Date().toISOString().slice(0, 10)) {
  let r = db.tasks.slice();
  if (!opts.all) r = r.filter((t) => !t.done);
  r.sort((a, b) => Number(a.done) - Number(b.done) || PRI[a.priority] - PRI[b.priority] || (a.due || '9999').localeCompare(b.due || '9999') || a.id - b.id);
  return r.map((t) => Object.assign({}, t, { overdue: !t.done && !!t.due && t.due < today }));
}
function format(rows) {
  if (!rows.length) return 'Nothing to do. Enjoy the free time.';
  return rows.map((t) => `${String(t.id).padStart(3)}  [${t.done ? 'x' : ' '}]  ${t.priority.padEnd(4)}  ${t.title}${t.due ? '  (due ' + t.due + (t.overdue ? ', OVERDUE' : '') + ')' : ''}`).join('\n');
}
function run(argv, file = FILE) {
  const [cmd, ...rest] = argv; const db = load(file);
  const flag = (n) => { const i = rest.indexOf(n); return i > -1 ? rest[i + 1] : undefined; };
  switch (cmd) {
    case 'add': { const title = rest.filter((x, i) => !x.startsWith('--') && !(i > 0 && rest[i - 1].startsWith('--'))).join(' '); const t = add(db, title, { priority: flag('--priority'), due: flag('--due') }); save(db, file); return 'Added #' + t.id + ': ' + t.title; }
    case 'list': return format(list(db, { all: rest.includes('--all') }));
    case 'done': { const t = done(db, rest[0]); save(db, file); return 'Completed #' + t.id + ': ' + t.title; }
    case 'rm': { const t = remove(db, rest[0]); save(db, file); return 'Removed #' + t.id; }
    default: return 'tasks - to-do list CLI (demo project by Ahmad Samir)\n\nUsage:\n  tasks add "Write report" [--priority high|med|low] [--due 2026-12-31]\n  tasks list [--all]\n  tasks done <id>\n  tasks rm <id>';
  }
}
if (require.main === module) { try { console.log(run(process.argv.slice(2))); } catch (e) { console.error('Error: ' + e.message); process.exit(1); } }
module.exports = { load, save, add, done, remove, list, format, run };
