// controllers/ventasController.js

module.exports = (query) => {

  // --- CREAR UNA VENTA (POST) ---
  const crearVenta = async (req, res) => {
    // Recibimos también 'efectivo' y 'cambio' del frontend
    const { cliente_id, items, efectivo, cambio } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'No hay items en la venta' });
    }

    try {
      let sub_total = 0;
      for (const it of items) {
        sub_total += it.precio_unitario * it.cantidad;
      }
      const total = sub_total;

      // 1. Insertar venta con efectivo y cambio reales
      const sqlVenta = `
        INSERT INTO ventas (cliente_id, total, sub_total, impuesto, efectivo, cambio, creado_en) 
        VALUES (?, ?, ?, 0, ?, ?, NOW())
      `;
      
      // Si no viene efectivo/cambio (por error), ponemos el total y 0
      const efectivoReal = efectivo !== undefined ? efectivo : total;
      const cambioReal = cambio !== undefined ? cambio : 0;

      const resultVenta = await query(sqlVenta, [cliente_id || 1, total, sub_total, efectivoReal, cambioReal]);
      const ventaId = resultVenta.insertId;

      // 2. Insertar items y descontar stock
      for (const it of items) {
        await query(
          'INSERT INTO venta_items (venta_id, producto_id, cantidad, precio_unitario, costo_unitario, subtotal) VALUES (?,?,?,?,?,?)',
          [ventaId, it.producto_id, it.cantidad, it.precio_unitario, it.costo_unitario || 0, it.precio_unitario * it.cantidad]
        );
        
        await query('UPDATE productos SET stock = stock - ? WHERE id = ?', [it.cantidad, it.producto_id]);
      }

      res.json({ ok: true, ventaId });

    } catch (err) {
      console.error('Error en crearVenta:', err);
      res.status(500).json({ error: 'Error al registrar la venta en base de datos' });
    }
  };

  // --- LISTAR VENTAS (GET) ---
  // Modificado para traer los detalles de los productos
  const listarVentas = async (req, res) => {
    try {
      // Esta consulta "concatena" los nombres de los productos en una sola columna de texto
      const sql = `
        SELECT 
          v.id, 
          v.total, 
          v.efectivo, 
          v.cambio, 
          v.creado_en,
          GROUP_CONCAT(CONCAT(vi.cantidad, 'x ', p.nombre) SEPARATOR ', ') as productos_vendidos
        FROM ventas v
        LEFT JOIN venta_items vi ON v.id = vi.venta_id
        LEFT JOIN productos p ON vi.producto_id = p.id
        GROUP BY v.id
        ORDER BY v.creado_en DESC
      `;

      const rows = await query(sql);
      res.json(rows);
    } catch (err) {
      console.error('Error en listarVentas:', err);
      res.status(500).json({ error: 'Error al obtener las ventas' });
    }
  };

  return {
    crearVenta,
    listarVentas
  };
};