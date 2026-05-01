import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Tchedale API')
    .setDescription(
      'API e-commerce complète avec gestion de shops, produits, commandes et paiements',
    )
    .setVersion('1.0.0')
    .setContact(
      'Support Tchedale',
      'https://tchedale.com',
      'support@tchedale.com',
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3000', 'Development')
    .addServer('https://api.tchedale.com', 'Production')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT Token obtenu via POST /auth/login',
        name: 'JWT',
        in: 'header',
      },
      'bearer',
    )
    .addTag('Auth', "Endpoints d'authentification")
    .addTag('Users', 'Gestion des utilisateurs')
    .addTag('Shops', 'Gestion des shops')
    .addTag('Products', 'Gestion des produits')
    .addTag('Categories', 'Gestion des catégories')
    .addTag('Orders', 'Gestion des commandes')
    .addTag('Clients', 'Gestion des profils clients')
    .addTag('Addresses', 'Gestion des adresses')
    .addTag('Payments', 'Gestion des paiements')
    .addTag('Commissions', 'Gestion des commissions')
    .addTag('OrderItems', 'Articles de commandes')
    .addTag('ShopCategories', 'Catégories de boutiques')
    .addTag('Health', 'Vérification de santé')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
}
