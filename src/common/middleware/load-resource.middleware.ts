import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

/**
 * Middleware générique pour charger une ressource par ID
 * Usage: app.use('/products/:id', loadResourceMiddleware(ProductsService, 'id'))
 */
export function createLoadResourceMiddleware(
  service: any,
  idParamName: string = 'id',
  resourceFieldName: string = 'resource',
) {
  return (req: Request, res: Response, next: NextFunction) => {
    const resourceId = req.params[idParamName];

    if (resourceId) {
      service
        .findOne(resourceId)
        .then((resource: any) => {
          req[resourceFieldName] = resource;
          next();
        })
        .catch(() => {
          res.status(404).json({ message: 'Resource not found' });
        });
    } else {
      next();
    }
  };
}
