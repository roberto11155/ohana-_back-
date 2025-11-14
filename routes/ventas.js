const express = require('express');
module.exports = (query) => {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const { cliente_id, items } = req.body;

    try {
      let sub_total = 0;
      for (const it of items) sub_total += it.precio_unitario * it.cantidad;
      const total = sub_total;
      const result = await query(
        'INSERT INTO ventas (cliente_id, total, sub_total, impuesto, efectivo, cambio) VALUES (?,?,?,?,?,?)',
        [cliente_id, total, sub_total, 0, total, 0]
      );
      const ventaId = result.insertId;

      for (const it of items) {
        await query(
          'INSERT INTO venta_items (venta_id, producto_id, cantidad, precio_unitario, costo_unitario, subtotal) VALUES (?,?,?,?,?,?)',
          [ventaId, it.producto_id, it.cantidad, it.precio_unitario, it.costo_unitario, it.precio_unitario * it.cantidad]
        );
        await query('UPDATE productos SET stock = stock - ? WHERE id = ?', [it.cantidad, it.producto_id]);
      }

      res.json({ ok: true, ventaId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al registrar la venta' });
    }
  });

  router.get('/', async (req, res) => {
    const rows = await query('SELECT * FROM ventas ORDER BY creado_en DESC');
    res.json(rows);
  });

  return router;
};
