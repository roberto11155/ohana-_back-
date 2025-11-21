module.exports = (query) => {
  return {
    // 1. Obtener todos los deudores
    listar: async (req, res) => {
      try {
        const sql = 'SELECT * FROM deudores ORDER BY nombre ASC';
        const resultados = await query(sql);
        res.json(resultados);
      } catch (error) {
        console.error('Error al listar deudores:', error);
        res.status(500).json({ error: 'Error al obtener deudores' });
      }
    },

    // 2. Crear nuevo deudor (CON DESCRIPCIÓN)
    crear: async (req, res) => {
      const { nombre, telefono, deuda, descripcion } = req.body;
      try {
        const sql = 'INSERT INTO deudores (nombre, telefono, deuda, descripcion) VALUES (?, ?, ?, ?)';
        // Guardamos la descripción. Si viene vacía, guardamos un string vacío.
        const resultado = await query(sql, [nombre, telefono, deuda || 0, descripcion || '']);
        res.json({ id: resultado.insertId, message: 'Deudor registrado' });
      } catch (error) {
        console.error('Error al crear deudor:', error);
        res.status(500).json({ error: 'Error al guardar' });
      }
    },

    // 3. Actualizar deudor (CON DESCRIPCIÓN)
    actualizar: async (req, res) => {
      const { id } = req.params;
      const { nombre, telefono, deuda, descripcion } = req.body;
      try {
        const sql = 'UPDATE deudores SET nombre = ?, telefono = ?, deuda = ?, descripcion = ? WHERE id = ?';
        await query(sql, [nombre, telefono, deuda, descripcion, id]);
        res.json({ message: 'Deudor actualizado correctamente' });
      } catch (error) {
        console.error('Error al actualizar:', error);
        res.status(500).json({ error: 'Error al actualizar' });
      }
    },

    // 4. Eliminar deudor
    eliminar: async (req, res) => {
      const { id } = req.params;
      try {
        await query('DELETE FROM deudores WHERE id = ?', [id]);
        res.json({ message: 'Deudor eliminado' });
      } catch (error) {
        res.status(500).json({ error: 'Error al eliminar' });
      }
    }
  };
};