// routes/proveedores.js
const express = require('express');

module.exports = (query) => {
  const router = express.Router();

  // Importar métodos del controlador pasándole "query"
  const {
    listarProveedores,
    crearProveedor
  } = require('../controllers/proveedoresController')(query);

  // Rutas
  router.get('/', listarProveedores);
  router.post('/', crearProveedor);

  return router;
};
