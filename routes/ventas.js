// routes/ventas.js
const express = require('express');

module.exports = (query) => {
  const router = express.Router({ strict: false }); // 'strict: false' evita errores con '/' al final

  const ventasController = require('../controllers/ventasController')(query);

  // POST /api/ventas/ -> Crea una venta
  router.post('/', ventasController.crearVenta);
  
  // GET /api/ventas/ -> Lista las ventas (para reportes)
  router.get('/', ventasController.listarVentas);

  return router;
};