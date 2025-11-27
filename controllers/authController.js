// controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// --- LOGIN ---
// (Usa los nombres de columna de tu foto: 'nombre_usuario' y 'contrasena')
exports.login = function(query) {
  return async function(req, res) {
    const { usuario, contrasena } = req.body;

    if (!usuario || !contrasena) {
      return res.status(400).json({ message: 'Usuario y contraseña son requeridos.' });
    }

    try {
      const sql = 'SELECT * FROM usuarios WHERE nombre_usuario = ?';
      const usuarios = await query(sql, [usuario]);

      if (usuarios.length === 0) {
        return res.status(401).json({ message: 'Credenciales inválidas' });
      }

      const user = usuarios[0];
      const match = await bcrypt.compare(contrasena, user.password);

      if (!match) {
        return res.status(401).json({ message: 'Credenciales inválidas' });
      }

      const token = jwt.sign(
        { id: user.id, usuario: user.nombre},
        'tu_secreto_aqui_preferiblemente_en_el_env',
        { expiresIn: '8h' }
      );

      res.json({ message: 'Login exitoso', token: token });

    } catch (err) {
      console.error('Error en el login:', err);
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  };
};

// --- REGISTER ---
// (Usa los nombres de columna de tu foto: 'nombre_usuario', 'contrasena', 'rol')
exports.register = function(query) {
  return async function(req, res) {
    const { usuario, contrasena } = req.body;
    
    if (!usuario || !contrasena) {
      return res.status(400).json({ message: 'Usuario y contraseña son requeridos.' });
    }

    try {
      const hash = await bcrypt.hash(contrasena, 10);
      const rolPorDefecto = 'empleado';
      
      const sql = 'INSERT INTO usuarios (nombre_usuario, contrasena, rol) VALUES (?, ?, ?)';
      
      await query(sql, [usuario, hash, rolPorDefecto]);
      
      res.status(201).json({ message: 'Usuario registrado exitosamente' });

    } catch (err) {
      console.error('Error en el registro:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'El nombre de usuario ya existe.' });
      }
      res.status(500).json({ message: 'Error al registrar usuario' });
    }
  };
};