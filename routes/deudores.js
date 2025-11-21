const express = require('express');

module.exports = (query) => {
  const router = express.Router();
  
  // Importamos el controlador pasándole la conexión (query)
  // Asegúrate de que la ruta relativa '../controllers/...' sea correcta según tu estructura
  const controller = require('../controllers/deudoresController')(query);

  router.get('/', controller.listar);
  router.post('/', controller.crear);
  router.put('/:id', controller.actualizar);
  router.delete('/:id', controller.eliminar);

  return router;
};