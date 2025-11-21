// routes/productos.js
const express = require('express');

module.exports = (query) => {
  // --- 1. ¡¡AQUÍ ESTÁ EL PRIMER CAMBIO!! ---
  // Le decimos al router que no sea "estricto" con las diagonales
  const router = express.Router({ strict: false }); 
  
  // Obtenemos TODAS las funciones del controlador
  const {
    productosList,
    obtenerProductoPorId,
    obtenerProductoPorCodigo, // La que usa "Nueva Venta"
    crearProducto,
    actualizarProducto,
    eliminarProducto
  } = require('../controllers/productosController')(query);
  // -----------------------------------------

  // --- RUTA PARA BUSCAR POR CÓDIGO DE BARRAS ---
  router.get('/buscar/:codigo', obtenerProductoPorCodigo);


  // --- RUTAS CRUD ESTÁNDAR (basadas en ID primario) ---
  
  // GET /api/productos/ (Listar todos)
  //
  // === ¡¡AQUÍ ESTÁ EL SEGUNDO CAMBIO!! ===
  // Quitamos el '?' que causaba el crash
  router.get('/', productosList); 
  
  // POST /api/productos/ (Crear uno)
  router.post('/', crearProducto);

  // GET /api/productos/5 (Obtener uno por ID)
  router.get('/:id', obtenerProductoPorId); 
  
  // PUT /api/productos/5 (Actualizar uno por ID)
  router.put('/:id', actualizarProducto);
  
  // DELETE /api/productos/5 (Eliminar uno por ID)
  router.delete('/:id', eliminarProducto);

  return router;
};