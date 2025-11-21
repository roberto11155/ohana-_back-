// controllers/proveedoresController.js

module.exports = (query) => {

  // Listar proveedores
  const listarProveedores = async (req, res) => {
    try {
      const rows = await query('SELECT * FROM proveedores');
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener proveedores' });
    }
  };

  // Insertar proveedor
  const crearProveedor = async (req, res) => {
    try {
      const { nombre, telefono, email } = req.body;

      const result = await query(
        'INSERT INTO proveedores (nombre, telefono, email) VALUES (?,?,?)',
        [nombre, telefono, email]
      );

      res.json({ id: result.insertId, mensaje: 'Proveedor creado' });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al crear proveedor' });
    }
  };

  return {
    listarProveedores,
    crearProveedor
  };
};
