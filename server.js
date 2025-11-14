// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

// 🔌 Conexión a la base de datos MariaDB
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ohana_pos',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 🔧 Helper para ejecutar consultas SQL
async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

// ✅ Importar rutas (cada módulo recibe el helper query)
const productosRouter = require('./routes/productos')(query);
const proveedoresRouter = require('./routes/proveedores')(query);
const clientesRouter = require('./routes/clientes')(query);
const ventasRouter = require('./routes/ventas')(query);
const reportesRouter = require('./routes/reportes')(query);
const authRouter = require('./routes/auth'); // 👈 Nueva ruta de login/registro

// ✅ Usar rutas
app.use('/api/productos', productosRouter);
app.use('/api/proveedores', proveedoresRouter);
app.use('/api/clientes', clientesRouter);
app.use('/api/ventas', ventasRouter);
app.use('/api/reportes', reportesRouter);
app.use('/api/auth', authRouter); // 👈 Nueva

// 🧠 Ruta de prueba (opcional)
app.get('/', (req, res) => {
  res.send('🚀 API Ohana corriendo correctamente');
});

// 🚀 Iniciar servidor
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`✅ Servidor Ohana corriendo en http://localhost:${port}`);
});
