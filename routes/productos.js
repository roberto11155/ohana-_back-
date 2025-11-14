const express = require('express');
module.exports = (query) => {
  const router = express.Router();

  // Listar productos
  router.get('/', async (req, res) => {
    const rows = await query('SELECT * FROM productos');
    res.json(rows);
  });

  // Obtener un producto por ID
  router.get('/:id', async (req, res) => {
    const rows = await query('SELECT * FROM productos WHERE id = ?', [req.params.id]);
    res.json(rows[0] || {});
  });

  // Crear producto
  router.post('/', async (req, res) => {
    const { codigo, nombre, descripcion, proveedor_id, costo, precio, stock, unidad } = req.body;
    const result = await query(
      'INSERT INTO productos (codigo,nombre,descripcion,proveedor_id,costo,precio,stock,unidad) VALUES (?,?,?,?,?,?,?,?)',
      [codigo, nombre, descripcion, proveedor_id, costo, precio, stock, unidad]
    );
    res.json({ id: result.insertId });
  });

  // Actualizar producto
  router.put('/:id', async (req, res) => {
    const { codigo, nombre, descripcion, proveedor_id, costo, precio, stock, unidad } = req.body;
    await query(
      'UPDATE productos SET codigo=?,nombre=?,descripcion=?,proveedor_id=?,costo=?,precio=?,stock=?,unidad=? WHERE id=?',
      [codigo, nombre, descripcion, proveedor_id, costo, precio, stock, unidad, req.params.id]
    );
    res.json({ ok: true });
  });

  // Eliminar producto
  router.delete('/:id', async (req, res) => {
    await query('DELETE FROM productos WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  });

  return router;
};
