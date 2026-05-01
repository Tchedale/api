import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Address } from './entities/address.entity';
import { Client } from '../clients/entities/client.entity';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(Address)
    private addressesRepository: Repository<Address>,
    @InjectRepository(Client)
    private clientsRepository: Repository<Client>,
  ) {}

  /**
   * Créer une adresse pour un client
   */
  async create(createAddressDto: CreateAddressDto, userId: number) {
    // Récupérer le client de l'utilisateur
    const client = await this.clientsRepository.findOne({
      where: { user: { id: userId } },
    });

    if (!client) {
      throw new NotFoundException('Client profile not found');
    }

    const address = this.addressesRepository.create({
      ...createAddressDto,
      client,
    });

    return this.addressesRepository.save(address);
  }

  /**
   * Récupérer toutes les adresses du client
   */
  async findByClient(userId: number) {
    const client = await this.clientsRepository.findOne({
      where: { user: { id: userId } },
    });

    if (!client) {
      throw new NotFoundException('Client profile not found');
    }

    return this.addressesRepository.find({
      where: { client: { id: client.id } },
      relations: ['client'],
    });
  }

  /**
   * Récupérer une adresse par son ID
   */
  async findOne(id: number) {
    const address = await this.addressesRepository.findOne({
      where: { id },
      relations: ['client', 'client.user'],
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  /**
   * Vérifier si l'utilisateur possède l'adresse
   */
  async checkOwnership(addressId: number, userId: number): Promise<Address> {
    const address = await this.findOne(addressId);

    if (address.client.user.id !== userId) {
      throw new ForbiddenException('You do not own this address');
    }

    return address;
  }

  /**
   * Mettre à jour une adresse
   */
  async update(id: number, updateAddressDto: UpdateAddressDto, userId: number) {
    // Vérifier l'ownership
    await this.checkOwnership(id, userId);

    // Exclure les champs immuables et mettre à jour seulement les champs autorisés
    const allowedFields = [
      'address',
      'city',
      'country',
      'zipCode',
      'isDefault',
    ];
    const updateData: any = {};

    for (const field of allowedFields) {
      if (updateAddressDto[field] !== undefined) {
        updateData[field] = updateAddressDto[field];
      }
    }

    return this.addressesRepository.update(id, updateData);
  }

  /**
   * Supprimer une adresse
   */
  async remove(id: number, userId: number) {
    // Vérifier l'ownership
    await this.checkOwnership(id, userId);

    await this.addressesRepository.delete(id);
    return { message: 'Address deleted successfully' };
  }
}
