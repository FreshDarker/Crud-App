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
    const items = todos
        .map((todo) => {
        const title = escapeHtml(todo.title);
        if (todo.id === editId) {
            return `
          <li>
            <form method="POST" action="/todos/${todo.id}/edit" style="display:inline">
              <input name="title" value="${title}" required />
              <button type="submit">Save</button>
            </form>
            <a href="/">Cancel</a>
          </li>`;
        }
        return `
        <li>
          <form method="POST" action="/todos/${todo.id}/toggle" style="display:inline">
            <button type="submit">${todo.done ? "Undo" : "Done"}</button>
          </form>
          <span style="${todo.done ? "text-decoration: line-through; color: gray;" : ""}">${title}</span>
          <a href="/?edit=${todo.id}">Edit</a>
          <form method="POST" action="/todos/${todo.id}/delete" style="display:inline">
            <button type="submit">Delete</button>
          </form>
        </li>`;
    })
        .join("");
    return `
    <!doctype html>
    <html>
      <head>
        <title>Todo CRUD</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 40px auto; }
          form { margin: 8px 0; }
          input { padding: 8px; width: 70%; }
          button { padding: 8px; margin-left: 4px; }
          a { margin-left: 8px; }
          li { margin: 10px 0; }
        </style>
      </head>
      <body>
        <h1>Todo List</h1>
        <form method="POST" action="/todos">
          <input name="title" placeholder="New todo" required />
          <button type="submit">Add</button>
        </form>
        <ul>${items}</ul>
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
