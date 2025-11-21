// controllers/reportesController.js

module.exports = (query) => {

  // 📌 1. Ventas del día
  const ventasDia = async (req, res) => {
    try {
      const rows = await query(`
        SELECT v.id, v.total, v.creado_en, c.nombre AS cliente
        FROM ventas v
        LEFT JOIN clientes c ON v.cliente_id = c.id
        WHERE DATE(v.creado_en) = CURDATE()
        ORDER BY v.creado_en DESC
      `);
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener ventas del día' });
    }
  };

  // 📌 2. Ventas del mes
  const ventasMes = async (req, res) => {
    try {
      const rows = await query(`
        SELECT v.id, v.total, v.creado_en, c.nombre AS cliente
        FROM ventas v
        LEFT JOIN clientes c ON v.cliente_id = c.id
        WHERE MONTH(v.creado_en) = MONTH(CURDATE())
        AND YEAR(v.creado_en) = YEAR(CURDATE())
        ORDER BY v.creado_en DESC
      `);
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener ventas del mes' });
    }
  };

  // 📌 3. Productos más vendidos (Se queda igual, usa ventas_detalles que ahora es venta_items)
  // NOTA: Ajusté 'ventas_detalles' a 'venta_items' para coincidir con tu controlador de ventas.
  const productosMasVendidos = async (req, res) => {
    try {
      const rows = await query(`
        SELECT 
          p.nombre,
          SUM(vi.cantidad) AS total_vendido
        FROM venta_items vi
        INNER JOIN productos p ON p.id = vi.producto_id
        GROUP BY p.id
        ORDER BY total_vendido DESC
        LIMIT 10
      `);
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener productos más vendidos' });
    }
  };

  // 📌 4. Total de ingresos
  const totalIngresos = async (req, res) => {
    try {
      const rows = await query(`
        SELECT SUM(total) AS ingresos_totales
        FROM ventas
      `);
      res.json(rows[0] || { ingresos_totales: 0 });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener ingresos totales' });
    }
  };

  // 📌 5. Conteo de clientes y productos
  const conteoDatos = async (req, res) => {
    try {
      // Si no tienes tabla clientes, esto podría fallar.
      // Ponemos un try/catch específico o devolvemos 0 si falla.
      let clientes = { total_clientes: 0 };
      try {
          const [resClientes] = await query(`SELECT COUNT(*) AS total_clientes FROM clientes`);
          clientes = resClientes;
      } catch(e) { /* Ignoramos si no existe la tabla clientes */ }
      
      const [productos] = await query(`SELECT COUNT(*) AS total_productos FROM productos`);

      res.json({
        clientes: clientes.total_clientes,
        productos: productos ? productos.total_productos : 0
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener conteo de datos' });
    }
  };

  return {
    ventasDia,
    ventasMes,
    productosMasVendidos,
    totalIngresos,
    conteoDatos
  };
};