// controllers/productosController.js

module.exports = (query) => {

  // 1. LISTAR PRODUCTOS (Solo activos)
  const productosList = async (req, res) => {
    try {
      // Intentamos traer solo los activos. Si la columna no existe, traemos todos.
      try {
        const rows = await query('SELECT * FROM productos WHERE activo = 1 ORDER BY id DESC');
        res.json(rows);
      } catch (e) {
        const rows = await query('SELECT * FROM productos ORDER BY id DESC');
        res.json(rows);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener productos' });
    }
  };

  // 2. OBTENER POR ID
  const obtenerProductoPorId = async (req, res) => {
    const { id } = req.params;
    try {
      const [producto] = await query('SELECT * FROM productos WHERE id = ?', [id]);
      if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
      res.json(producto);
    } catch (error) {
      res.status(500).json({ error: 'Error al obtener el producto' });
    }
  };

  // 3. BÚSQUEDA HÍBRIDA (CÓDIGO O NOMBRE)
  const obtenerProductoPorCodigo = async (req, res) => {
    const { codigo } = req.params; 
    try {
      // 1. Buscar por código exacto
      let sql = 'SELECT * FROM productos WHERE codigo_barras = ?';
      let productos = await query(sql, [codigo]);

      // 2. Si no hay, buscar por nombre
      if (productos.length === 0) {
        sql = 'SELECT * FROM productos WHERE nombre LIKE ?';
        productos = await query(sql, [`%${codigo}%`]);
      }

      if (productos.length === 0) {
        return res.status(404).json({ error: 'Producto no encontrado' });
      }
      
      // Filtramos solo los activos si la propiedad existe
      const activos = productos.filter(p => p.activo !== 0); 
      res.json(activos.length > 0 ? activos : productos);

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al buscar producto' });
    }
  };

  // 4. CREAR PRODUCTO
  const crearProducto = async (req, res) => {
    const { nombre, precio_venta, stock, codigo_barras, proveedor, precio_compra } = req.body;
    if (!nombre || precio_venta === undefined) return res.status(400).json({ error: 'Faltan datos' });
    
    try {
      // Intentamos guardar con la columna 'activo'
      const sql = `INSERT INTO productos (nombre, precio_venta, stock, codigo_barras, proveedor, precio_compra, activo) VALUES (?, ?, ?, ?, ?, ?, 1)`;
      const result = await query(sql, [nombre, precio_venta, stock||0, codigo_barras||null, proveedor||null, precio_compra||0]);
      res.status(201).json({ id: result.insertId, ...req.body });
    } catch (error) {
       // Fallback si la columna no existe
       try {
          const sql = `INSERT INTO productos (nombre, precio_venta, stock, codigo_barras, proveedor, precio_compra) VALUES (?, ?, ?, ?, ?, ?)`;
          const result = await query(sql, [nombre, precio_venta, stock||0, codigo_barras||null, proveedor||null, precio_compra||0]);
          res.status(201).json({ id: result.insertId, ...req.body });
       } catch(e) {
          console.error("Error al crear:", e);
          res.status(500).json({ error: 'Error al crear producto' });
       }
    }
  };

  // 5. ACTUALIZAR PRODUCTO
  const actualizarProducto = async (req, res) => {
    const { id } = req.params;
    const { nombre, precio_venta, stock, codigo_barras, proveedor, precio_compra } = req.body;
    try {
      const sql = `UPDATE productos SET nombre=?, precio_venta=?, stock=?, codigo_barras=?, proveedor=?, precio_compra=? WHERE id=?`;
      await query(sql, [nombre, precio_venta, stock, codigo_barras, proveedor, precio_compra, id]);
      res.json({ id, ...req.body });
    } catch (error) {
      res.status(500).json({ error: 'Error update' });
    }
  };

  // 6. ELIMINAR PRODUCTO (¡AQUÍ ESTÁ LA SOLUCIÓN!)
  const eliminarProducto = async (req, res) => {
    const { id } = req.params;
    try {
      // INTENTO 1: "Soft Delete" (Archivar)
      // Esto funcionará si hiciste el Paso 1 (agregar columna activo)
      const result = await query('UPDATE productos SET activo = 0 WHERE id = ?', [id]);
      
      if (result.affectedRows === 0) {
          // Si no afectó nada, tal vez el ID no existe
          return res.status(404).json({ error: 'Producto no encontrado' });
      }
      // Éxito: Se "borró" (archivó)
      res.status(204).send();

    } catch (error) {
      // Si falla (ej. no existe la columna 'activo'), intentamos borrar de verdad
      console.log("Fallo soft delete, intentando hard delete...");
      
      try {
        const result = await query('DELETE FROM productos WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Producto no encontrado' });
        res.status(204).send();
      } catch (e) {
        // Si falla aquí, es porque TIENE VENTAS y no tienes la columna activo
        console.error('Error final eliminar:', e);
        res.status(500).json({ 
            error: 'No se puede borrar: Este producto ya tiene ventas registradas. Agrega la columna "activo" a tu base de datos para poder archivarlo.' 
        });
      }
    }
  };

  return {
    productosList,
    obtenerProductoPorId,
    obtenerProductoPorCodigo,
    crearProducto,
    actualizarProducto,
    eliminarProducto
  };
};