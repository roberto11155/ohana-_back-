const express = require('express');
module.exports = (query) => {
  const router = express.Router();

  // Ventas del día
  router.get('/ventas-dia', async (req, res) => {
    const { fecha } = req.query;
    const ventas = await query(
      `SELECT v.*, vi.producto_id, vi.cantidad, vi.precio_unitario, vi.costo_unitario
       FROM ventas v
       JOIN venta_items vi ON v.id = vi.venta_id
       WHERE DATE(v.creado_en) = ?`,
      [fecha]
    );

    let ingreso = 0, costoTotal = 0;
    for (const v of ventas) {
      ingreso += v.precio_unitario * v.cantidad;
      costoTotal += v.costo_unitario * v.cantidad;
    }

    res.json({ ventas, ingreso, costoTotal, ganancia: ingreso - costoTotal });
  });

  return router;
};
