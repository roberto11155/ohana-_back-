// routes/auth.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Ahora, este módulo exporta una FUNCIÓN que recibe "query"
module.exports = (query) => {
  // Y pasamos "query" a cada función del controlador
  router.post('/register', authController.register(query));
  router.post('/login', authController.login(query));
  
  return router;
};