require('dotenv').config();
const express = require('express');
const helmet = require('helmet');

const authRoutes = require('./routes/auth.routes');
const taskRoutes = require('./routes/tasks.routes');

const app = express();

// --- Seguridad base ---
// Helmet setea headers HTTP seguros automáticamente
app.use(helmet());

// Parseo de JSON con límite de tamaño (evita payload bombing)
app.use(express.json({ limit: '10kb' }));

// --- Rutas ---
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// --- Ruta raíz ---
app.get('/', (req, res) => {
  res.json({ message: 'Security Task Manager API', status: 'running' });
});

// --- Handler de rutas no encontradas ---
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// --- Handler de errores global ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  // Nunca exponer detalles internos del error al cliente
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});