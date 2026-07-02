"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const app = (0, express_1.default)();
const prisma = new client_1.PrismaClient();
const port = Number(process.env.PORT || 3000);
app.use(express_1.default.urlencoded({ extended: true }));
function escapeHtml(value) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
function page(todos, editId) {
    const completed = todos.filter((todo) => todo.done).length;
    const items = todos
        .map((todo) => {
        const title = escapeHtml(todo.title);
        if (todo.id === editId) {
            return `
          <li class="todo-card editing">
            <form class="edit-form" method="POST" action="/todos/${todo.id}/edit">
              <input class="edit-input" name="title" value="${title}" required />
              <div class="actions">
                <button class="btn primary" type="submit">Save</button>
                <a class="btn ghost" href="/">Cancel</a>
              </div>
            </form>
          </li>`;
        }
        return `
        <li class="todo-card ${todo.done ? "done" : ""}">
          <form method="POST" action="/todos/${todo.id}/toggle">
            <button class="check-button" type="submit" aria-label="Toggle todo">
              ${todo.done ? "?" : ""}
            </button>
          </form>
          <span class="todo-title">${title}</span>
          <div class="actions">
            <a class="btn ghost" href="/?edit=${todo.id}">Edit</a>
            <form method="POST" action="/todos/${todo.id}/delete">
              <button class="btn danger" type="submit">Delete</button>
            </form>
          </div>
        </li>`;
    })
        .join("");
    const emptyState = `
    <li class="empty-state">
      <strong>No todos yet</strong>
      <span>Add your first task above.</span>
    </li>`;
    return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Todo CRUD</title>
        <style>
          * { box-sizing: border-box; }

          body {
            margin: 0;
            min-height: 100vh;
            font-family: Arial, sans-serif;
            color: #172033;
            background: #eef2f7;
          }

          .page {
            width: min(760px, calc(100% - 32px));
            margin: 0 auto;
            padding: 56px 0;
          }

          .app {
            background: #ffffff;
            border: 1px solid #dbe3ee;
            border-radius: 8px;
            box-shadow: 0 18px 50px rgba(31, 42, 68, 0.12);
            overflow: hidden;
          }

          .header {
            padding: 28px 32px;
            background: #1f2a44;
            color: #ffffff;
          }

          .header h1 {
            margin: 0 0 8px;
            font-size: 32px;
            letter-spacing: 0;
          }

          .header p {
            margin: 0;
            color: #c8d3e3;
          }

          .content {
            padding: 28px 32px 32px;
          }

          .add-form {
            display: flex;
            gap: 10px;
            margin-bottom: 24px;
          }

          input {
            width: 100%;
            min-width: 0;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 12px 14px;
            font: inherit;
            color: #172033;
            outline: none;
          }

          input:focus {
            border-color: #2563eb;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
          }

          .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 42px;
            border: 0;
            border-radius: 8px;
            padding: 0 14px;
            font: inherit;
            font-weight: 700;
            text-decoration: none;
            cursor: pointer;
            white-space: nowrap;
          }

          .primary {
            background: #2563eb;
            color: #ffffff;
          }

          .ghost {
            background: #edf2f7;
            color: #24324b;
          }

          .danger {
            background: #fee2e2;
            color: #b42318;
          }

          .stats {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 14px;
            color: #64748b;
            font-size: 14px;
          }

          .todo-list {
            list-style: none;
            margin: 0;
            padding: 0;
            display: grid;
            gap: 10px;
          }

          .todo-card {
            display: grid;
            grid-template-columns: auto 1fr auto;
            align-items: center;
            gap: 12px;
            padding: 14px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            background: #ffffff;
          }

          .todo-card.done {
            background: #f8fafc;
          }

          .todo-card.done .todo-title {
            color: #94a3b8;
            text-decoration: line-through;
          }

          .check-button {
            width: 32px;
            height: 32px;
            border: 2px solid #2563eb;
            border-radius: 50%;
            background: #ffffff;
            color: #2563eb;
            font-weight: 800;
            cursor: pointer;
          }

          .todo-title {
            overflow-wrap: anywhere;
            font-weight: 700;
          }

          .actions {
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .actions form {
            margin: 0;
          }

          .editing {
            display: block;
          }

          .edit-form {
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 10px;
          }

          .empty-state {
            display: grid;
            gap: 6px;
            padding: 26px;
            border: 1px dashed #cbd5e1;
            border-radius: 8px;
            color: #64748b;
            text-align: center;
          }

          .empty-state strong {
            color: #172033;
          }

          @media (max-width: 620px) {
            .page { width: min(100% - 20px, 760px); padding: 20px 0; }
            .header, .content { padding: 22px; }
            .add-form, .edit-form { grid-template-columns: 1fr; display: grid; }
            .todo-card { grid-template-columns: auto 1fr; }
            .actions { grid-column: 1 / -1; justify-content: flex-end; }
          }
        </style>
      </head>
      <body>
        <main class="page">
          <section class="app">
            <header class="header">
              <h1>Todo List</h1>
              <p>Keep your tasks organized and easy to update.</p>
            </header>
            <div class="content">
              <form class="add-form" method="POST" action="/todos">
                <input name="title" placeholder="Add a new task..." required />
                <button class="btn primary" type="submit">Add Task</button>
              </form>
              <div class="stats">
                <span>${todos.length} total</span>
                <span>${completed} completed</span>
              </div>
              <ul class="todo-list">${items || emptyState}</ul>
            </div>
          </section>
        </main>
      </body>
    </html>`;
}
app.get("/", async (req, res) => {
    const editId = req.query.edit ? Number(req.query.edit) : undefined;
    const todos = await prisma.todo.findMany({ orderBy: { createdAt: "desc" } });
    res.send(page(todos, editId));
});
app.post("/todos", async (req, res) => {
    const title = String(req.body.title || "").trim();
    if (title) {
        await prisma.todo.create({ data: { title } });
    }
    res.redirect("/");
});
app.post("/todos/:id/edit", async (req, res) => {
    const id = Number(req.params.id);
    const title = String(req.body.title || "").trim();
    if (title) {
        await prisma.todo.update({ where: { id }, data: { title } }).catch(() => null);
    }
    res.redirect("/");
});
app.post("/todos/:id/toggle", async (req, res) => {
    const id = Number(req.params.id);
    const todo = await prisma.todo.findUnique({ where: { id } });
    if (todo) {
        await prisma.todo.update({ where: { id }, data: { done: !todo.done } });
    }
    res.redirect("/");
});
app.post("/todos/:id/delete", async (req, res) => {
    await prisma.todo.delete({ where: { id: Number(req.params.id) } }).catch(() => null);
    res.redirect("/");
});
app.listen(port, () => {
    console.log(`Todo app running at http://localhost:${port}`);
});
