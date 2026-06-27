const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');
const usuarioRoutes = require('./routes/usuarioRoutes');
const manifestacaoRoutes = require('./routes/manifestacaoRoutes');
const respostaRoutes = require('./routes/respostaRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/usuarios', usuarioRoutes);
app.use('/manifestacoes', manifestacaoRoutes);
app.use('/respostas', respostaRoutes);

module.exports = app;
