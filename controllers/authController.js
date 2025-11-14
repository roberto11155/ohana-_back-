// controllers/authController.js
const pool = require('../db');
const bcrypt = require('bcrypt');

exports.register = async (req, res) => {
  const { nombre, email, password } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)',
      [nombre, email, hashed]
    );
    res.json({ ok: true, mensaje: 'Usuario registrado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM usuarios WHERE email=?', [email]);

    if (rows.length === 0)
      return res.status(401).json({ error: 'Usuario no encontrado' });

    const user = rows[0];

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(401).json({ error: 'Contraseña incorrecta' });

    res.json({
      ok: true,
      mensaje: 'Login exitoso',
      usuario: { id: user.id, nombre: user.nombre }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};
