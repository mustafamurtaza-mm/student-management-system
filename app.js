
const express = require("express");
const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static("public"));

const dbPath = process.env.DB_FILE || "./data/students.db";

if (dbPath !== ":memory:") {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    course TEXT NOT NULL
  )
`);

app.get("/api/students", (req, res) => {
  const students = db.prepare("SELECT * FROM students").all();
  res.json(students);
});

app.post("/api/students", (req, res) => {
  const { name, email, course } = req.body;

  if (!name || !email || !course) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  if(!emailRegex.test(email)){
    return res.status(400).json({error: "Invalid Email Format"});
  }

  try {
    const result = db.prepare(
      "INSERT INTO students (name, email, course) VALUES (?, ?, ?)"
    ).run(name, email, course);

    res.status(201).json({
      id: result.lastInsertRowid,
      name,
      email,
      course
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ error: "Email already exists" });
    }
    res.status(500).json({ error: "Database error" });
  }
});

app.put("/api/students/:id", (req, res) => {
  const { name, email, course } = req.body;

  if (!name || !email || !course) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const result = db.prepare(
    "UPDATE students SET name=?, email=?, course=? WHERE id=?"
  ).run(name, email, course, req.params.id);

  if (!result.changes) {
    return res.status(404).json({ error: "Student not found" });
  }

  res.json({ message: "Student updated successfully" });
});

app.delete("/api/students/:id", (req, res) => {
  const result = db.prepare(
    "DELETE FROM students WHERE id=?"
  ).run(req.params.id);

  if (!result.changes) {
    return res.status(404).json({ error: "Student not found" });
  }

  res.json({ message: "Student deleted successfully" });
});

module.exports = app;
