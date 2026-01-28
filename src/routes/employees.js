import express from "express";
import pool from "../../db.js";

const router = express.Router();

// Get all employees with optional search
router.get("/", async (req, res) => {
  const { search } = req.query;
  try {
    const query = search
      ? "SELECT * FROM employees WHERE name ILIKE $1 OR email ILIKE $1 ORDER BY id ASC"
      : "SELECT * FROM employees ORDER BY id ASC";
    const values = search ? [`%${search}%`] : [];
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Add employee
router.post("/", async (req, res) => {
  const { name, email, position, salary } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "Name and Email are required" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO employees (name, email, position, salary) VALUES ($1,$2,$3,$4) RETURNING *",
      [name, email, position || "", salary || 0]
    );
    res.status(201).json({message: "Employee Added successfully"});
  } catch (err) {
    console.error(err);
    if (err.code === "23505") {
      return res.status(400).json({ message: "Email already exists" });
    }
    res.status(500).json({ message: "Server error" });
  }
});

// Update employee
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, email, position, salary } = req.body;
  try {
    const result = await pool.query(
      "UPDATE employees SET name=$1,email=$2,position=$3,salary=$4 WHERE id=$5 RETURNING *",
      [name, email, position, salary, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Delete employee
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM employees WHERE id=$1", [id]);
    res.json({ message: "Employee deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
