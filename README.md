# Növbəti

A task planner that runs entirely in the browser. "Növbəti" is Azerbaijani for "next", and the interface is in Azerbaijani.

## Features

- Priority, category and due date for each task
- Search, status and category filters, sorting by priority or due date
- Drag-and-drop ordering, with keyboard support
- Double-click a task to edit it
- Undo after deleting
- Statistics view
- Optional browser notifications for due tasks, while the page is open
- Light and dark themes
- Tasks and settings are saved in `localStorage`

## Tech stack

React 18 · Redux · dnd-kit · Vite 6

## Getting started

```bash
git clone https://github.com/nurlancoder/novbeti-task-planner.git
cd novbeti-task-planner
npm install
npm run dev
```

`npm run build` creates a production build and `npm run lint` runs ESLint.

## Project structure

```text
src/
  redux/        Actions, reducer and the localStorage-backed store
  component/    Task list, counter and statistics
```

## License

MIT. See [LICENSE](LICENSE).
