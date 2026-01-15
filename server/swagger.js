const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Agent Debate Demo API',
      version: '1.0.0',
      description: 'API for User Management and Debate System',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local server',
      },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
            }
        }
    }
  },
  apis: ['./routes/*.js', './controllers/*.js'], // Files containing annotations
};

module.exports = swaggerJsdoc(options);
