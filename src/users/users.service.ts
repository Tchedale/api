import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { RegisterDto } from '../dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  /**
   * Trouver un utilisateur par email
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
    });
  }

  /**
   * Sauvegarder un utilisateur
   */
  async save(user: User): Promise<User> {
    return this.usersRepository.save(user);
  }

  /**
   * Créer un nouvel utilisateur
   */
  async create(dto: RegisterDto): Promise<User> {
    const exists = await this.usersRepository.findOne({
      where: { email: dto.email },
    });

    if (exists) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = this.usersRepository.create({
      email: dto.email,
      passwordHash,
      role: dto.role,
    });
    const savedUser = await this.usersRepository.save(user);

    return savedUser;
  }

  /**
   * Récupérer le profil d'un utilisateur
   */
  async getProfile(
    userId: number,
  ): Promise<Omit<User, 'passwordHash' | 'refreshTokenHash'>> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Exclure les mots de passe de la réponse
    const { passwordHash, refreshTokenHash, ...profileData } = user;

    return profileData;
  }

  /**
   * Mettre à jour le profil d'un utilisateur
   */
  async updateProfile(
    userId: number,
    updateProfileDto: UpdateProfileDto,
  ): Promise<Omit<User, 'passwordHash' | 'refreshTokenHash'>> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Exclure les champs immuables et mettre à jour seulement les champs autorisés
    const allowedFields = [];
    const updateData: any = {};

    // Aucun champ modifiable pour l'utilisateur lui-même (pas d'email/rôle change)
    // Dans une vraie app, vous pourriez ajouter firstName, lastName, phone, etc.

    if (
      updateProfileDto.email !== undefined &&
      updateProfileDto.email !== user.email
    ) {
      // Vérifier l'unicité du nouvel email
      const exists = await this.usersRepository.findOne({
        where: { email: updateProfileDto.email },
      });
      if (exists) {
        throw new ConflictException('Email already in use');
      }
      updateData.email = updateProfileDto.email;
    }

    const updatedUser = Object.assign(user, updateData);
    const saved = await this.usersRepository.save(updatedUser);

    // Exclure les mots de passe de la réponse
    const { passwordHash, refreshTokenHash, ...profileData } = saved;

    return profileData;
  }

  /**
   * Récupérer un utilisateur par ID
   */
  async findOne(id: number): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
    });
  }

  /**
   * Récupérer tous les utilisateurs (admin seulement)
   */
  async findAll(): Promise<Omit<User, 'passwordHash' | 'refreshTokenHash'>[]> {
    const users = await this.usersRepository.find();

    // Exclure les mots de passe
    return users.map(({ passwordHash, refreshTokenHash, ...rest }) => rest);
  }

  /**
   * Supprimer un utilisateur
   */
  async remove(id: number): Promise<void> {
    const user = await this.usersRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.usersRepository.remove(user);
  }
}
