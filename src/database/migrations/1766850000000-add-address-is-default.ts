import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * L'entité Address déclare la colonne "isdefault" (@Column({ name: 'isdefault' }))
 * mais aucune migration ne la créait => GET /clients/profile et /addresses échouaient.
 */
export class AddAddressIsDefault1766850000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "addresses" ADD COLUMN IF NOT EXISTS "isdefault" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "addresses" DROP COLUMN IF EXISTS "isdefault"`);
  }
}
