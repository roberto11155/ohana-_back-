const express = require('express');

module.exports = (query) => {
  const router = express.Router({ strict: false });
  // Importamos el controlador que ya tenías hecho
  const reportesController = require('../controllers/reportesController')(query);

  // Mapeamos las rutas del frontend a las funciones del controlador
  router.get('/ventas-dia', reportesController.ventasDia);
  router.get('/ventas-mes', reportesController.ventasMes);
  router.get('/mas-vendidos', reportesController.productosMasVendidos);
  router.get('/total-ingresos', reportesController.totalIngresos);
  router.get('/conteo-datos', reportesController.conteoDatos);

  return router;
};