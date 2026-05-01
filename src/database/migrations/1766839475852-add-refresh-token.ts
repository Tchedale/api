import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRefreshToken1766839475852 implements MigrationInterface {
  name = 'AddRefreshToken1766839475852';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "refreshTokenHash" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "refreshTokenHash"`,
    );
  }
}
