const express = require('express');
module.exports = (query) => {
  const router = express.Router();

  router.get('/', async (req, res) => {
    const rows = await query('SELECT * FROM proveedores');
    res.json(rows);
  });

  router.post('/', async (req, res) => {
    const { nombre, telefono, email, direccion } = req.body;
    const result = await query(
      'INSERT INTO proveedores (nombre, telefono, email, direccion) VALUES (?,?,?,?)',
      [nombre, telefono, email, direccion]
    );
    res.json({ id: result.insertId });
  });

  return router;
};
