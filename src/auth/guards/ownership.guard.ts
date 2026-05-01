import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

// Clé metadata pour identifier les propriétés à vérifier
export const OWNERSHIP_KEY = 'ownership';

export interface OwnershipConfig {
  // Chemin pour atteindre l'ID de la ressource dans la requête (params, query, body)
  resourceId: 'params' | 'query' | 'body';
  resourceIdField: string; // ex: 'id', 'productId'
  // Fonction pour extraire l'owner ID de la ressource depuis la DB
  ownerExtractor: (resource: any) => number;
}

@Injectable()
export class OwnershipGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Récupérer la config d'ownership si elle existe
    const ownershipConfig = this.reflector.get<OwnershipConfig>(
      OWNERSHIP_KEY,
      context.getHandler(),
    );

    // Si pas de config, laisser passer (le guard n'est pas appliqué à cette route)
    if (!ownershipConfig) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    // Les admins peuvent tout faire
    if (user.role === 'ADMIN') {
      return true;
    }

    // Récupérer l'ID de la ressource
    const source = request[ownershipConfig.resourceId];
    const resourceId = source[ownershipConfig.resourceIdField];

    if (!resourceId) {
      throw new ForbiddenException('Resource ID not found');
    }

    // La requête doit fournir la ressource via request.resource
    const resource = request.resource;

    if (!resource) {
      throw new ForbiddenException('Resource not found');
    }

    // Vérifier l'ownership
    const ownerId = ownershipConfig.ownerExtractor(resource);

    if (ownerId !== user.id) {
      throw new ForbiddenException(
        'You do not have permission to access this resource',
      );
    }

    return true;
  }
}

// Décorateur pour appliquer la vérification d'ownership
export const CheckOwnership = (config: OwnershipConfig) =>
  SetMetadata(OWNERSHIP_KEY, config);
