require('dotenv').config();
const express = require('express');
const cors = require('cors');
//const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

console.log("*****************************************");
console.log("INTENTANDO CONECTAR A LA BASE DE DATOS:");
console.log("Host:", process.env.DB_HOST);
console.log("User:", process.env.DB_USER);
console.log("Database:", process.env.DB_NAME);
console.log("Password:", process.env.DB_PASSWORD ? "Sí tiene" : "No tiene");
console.log("*****************************************");

// 🔌 Conexión a la base de datos MariaDB
const pool = require('./db.js'); 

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
const authRouter = require('./routes/auth')(query); 
// 👇 AQUÍ AGREGAMOS LA NUEVA RUTA DE DEUDORES
const deudoresRouter = require('./routes/deudores')(query); 

// ✅ Usar rutas
app.use('/api/productos', productosRouter);
app.use('/api/proveedores', proveedoresRouter);
app.use('/api/clientes', clientesRouter);
app.use('/api/ventas', ventasRouter);
app.use('/api/reportes', reportesRouter);
app.use('/api/auth', authRouter);
// 👇 AQUÍ ACTIVAMOS LA RUTA
app.use('/api/deudores', deudoresRouter);


// 🧠 Ruta de prueba (opcional)
app.get('/', (req, res) => {
  res.send('🚀 API Ohana corriendo correctamente');
});

// 🚀 Iniciar servidor
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`✅ Servidor Ohana corriendo en http://localhost:${port}`);
});