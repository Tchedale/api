import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

// Horodatage initial (1712688100000) antérieur à Init : replacée après Init et rendue idempotente.
export class AddEmailVerificationToUsers1766840100000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const columns = [
      new TableColumn({ name: 'emailVerified', type: 'boolean', default: false, isNullable: false }),
      new TableColumn({ name: 'emailVerificationToken', type: 'varchar', isNullable: true }),
      new TableColumn({ name: 'emailVerificationTokenExpires', type: 'timestamp', isNullable: true }),
      new TableColumn({ name: 'passwordResetToken', type: 'varchar', isNullable: true }),
      new TableColumn({ name: 'passwordResetTokenExpires', type: 'timestamp', isNullable: true }),
    ];

    for (const column of columns) {
      if (!(await queryRunner.hasColumn('users', column.name))) {
        await queryRunner.addColumn('users', column);
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('users', 'emailVerified');
    await queryRunner.dropColumn('users', 'emailVerificationToken');
    await queryRunner.dropColumn('users', 'emailVerificationTokenExpires');
    await queryRunner.dropColumn('users', 'passwordResetToken');
    await queryRunner.dropColumn('users', 'passwordResetTokenExpires');
  }
}
