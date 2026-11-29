# tasks-cli

A to-do list for the terminal. Priorities, due dates, overdue warnings, JSON file storage. Node.js, no dependencies.

![Screenshot](screenshot.svg)

> Demo / personal project by Ahmad Samir. Not client work.

```
node tasks.js add "Write report" --priority high --due 2026-12-31
node tasks.js list
node tasks.js done 1
node tasks.js list --all
node tasks.js rm 1
npm test
```

Data is stored in `~/.tasks-cli.json` (override with the `TASKS_FILE` environment variable).
