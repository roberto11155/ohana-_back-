const express = require('express');

module.exports = (query) => {
  const router = express.Router();

  // Importar controlador
  const { obtenerClientes, insertarCliente } = require('../controllers/clientesController')(query);

  // Rutas
  router.get('/', obtenerClientes);
  router.post('/', insertarCliente);

  return router;
};
