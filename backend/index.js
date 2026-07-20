const express = require('express');
const axios = require('axios');
const cors = require('cors');
const mongoose = require('mongoose');
const peliculasRouter = require('./routes/peliculas');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Conectado a MongoDB Atlas');
  })
  .catch((err) => {
    console.error('❌ Error al conectar a MongoDB:', err);
  });

app.use('/api/peliculas', peliculasRouter);

const PORT = 4000;

app.get('/', (req, res) => {
  res.send('Servidor proxy funcionando correctamente');
});

app.post('/api/recomendaciones', async (req, res) => {

  const { prompt } = req.body;

  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openrouter/free',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const recomendacion =
      response.data.choices[0].message.content;

    res.json({ recomendacion });

  } catch (error) {

    console.log(
      error.response?.data || error.message
    );

    res.status(500).json({
      error: 'Error al obtener recomendación de IA'
    });
  }
});

app.listen(PORT, () => {
  console.log(
    `Servidor proxy corriendo en http://localhost:${PORT}`
  );
});