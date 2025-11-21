module.exports = (query) => {

  // Obtener todos los clientes
  const obtenerClientes = async (req, res) => {
    try {
      const rows = await query('SELECT * FROM clientes');
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener clientes' });
    }
  };

  // Insertar un nuevo cliente
  const insertarCliente = async (req, res) => {
    try {
      const { nombre, telefono, email, direccion } = req.body;

      const result = await query(
        'INSERT INTO clientes (nombre, telefono, email, direccion) VALUES (?,?,?,?)',
        [nombre, telefono, email, direccion]
      );

      res.json({ id: result.insertId, mensaje: "Cliente registrado correctamente" });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al insertar cliente' });
    }
  };

  // Exportar funciones
  return {
    obtenerClientes,
    insertarCliente
  };
};
