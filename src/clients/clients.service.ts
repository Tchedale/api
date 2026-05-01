import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from './entities/client.entity';
import { User } from '../users/entities/user.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private clientsRepository: Repository<Client>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  /**
   * Créer un client (OneToOne avec User)
   */
  async create(createClientDto: CreateClientDto, userId: number) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Vérifier qu'il n'existe pas déjà un client pour cet user
    const existingClient = await this.clientsRepository.findOne({
      where: { user: { id: userId } },
    });
    if (existingClient) {
      throw new ForbiddenException(
        'Client profile already exists for this user',
      );
    }

    const client = this.clientsRepository.create({
      ...createClientDto,
      user,
    });
    return this.clientsRepository.save(client);
  }

  /**
   * Récupérer tous les clients (admin only, via guard)
   */
  async findAll() {
    return this.clientsRepository.find({
      relations: ['user', 'addresses', 'orders'],
    });
  }

  /**
   * Récupérer un client par ID
   */
  async findOne(id: number) {
    const client = await this.clientsRepository.findOne({
      where: { id },
      relations: ['user', 'addresses', 'orders'],
    });
    if (!client) {
      throw new NotFoundException('Client not found');
    }
    return client;
  }

  /**
   * Récupérer le profil client de l'utilisateur connecté
   */
  async getProfile(userId: number) {
    try {
      console.log('getProfile called with userId:', userId);
      const query = this.clientsRepository
        .createQueryBuilder('c')
        .where('c.user_id = :userId', { userId })
        .leftJoinAndSelect('c.addresses', 'a');

      console.log('Generated SQL:', query.getSql());
      console.log('Query parameters:', query.getParameters());

      const client = await query.getOne();

      if (!client) {
        throw new NotFoundException('Client profile not found');
      }

      return client;
    } catch (error) {
      console.error('getProfile error:', error);
      throw error;
    }
  }

  /**
   * Vérifier l'ownership d'un client
   */
  async checkOwnership(clientId: number, userId: number): Promise<Client> {
    const client = await this.findOne(clientId);
    if (client.user.id !== userId) {
      throw new ForbiddenException('You do not own this client profile');
    }
    return client;
  }

  /**
   * Mettre à jour un client
   */
  async update(id: number, updateClientDto: UpdateClientDto, userId: number) {
    await this.checkOwnership(id, userId);

    const allowedFields = ['firstName', 'lastName', 'phone'];
    const updateData: any = {};

    for (const field of allowedFields) {
      if (updateClientDto[field] !== undefined) {
        updateData[field] = updateClientDto[field];
      }
    }

    if (Object.keys(updateData).length > 0) {
      await this.clientsRepository.update(id, updateData);
    }

    return this.findOne(id);
  }

  /**
   * Supprimer un client
   */
  async remove(id: number, userId: number) {
    await this.checkOwnership(id, userId);
    await this.clientsRepository.delete(id);
    return { message: 'Client profile deleted successfully' };
  }
}
