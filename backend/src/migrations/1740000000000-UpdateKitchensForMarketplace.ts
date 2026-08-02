import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateKitchensForMarketplace1740000000000
  implements MigrationInterface
{
  name = 'UpdateKitchensForMarketplace1740000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis`);

    await queryRunner.query(`
      ALTER TABLE "kitchens"
      ADD COLUMN "is_open" boolean NOT NULL DEFAULT true
    `);

    await queryRunner.query(`
      ALTER TABLE "kitchens"
      ADD COLUMN "location" geography(Point, 4326)
    `);

    await queryRunner.query(`
      UPDATE "kitchens"
      SET "location" = ST_SetSRID(
        ST_MakePoint("longitude"::double precision, "latitude"::double precision),
        4326
      )::geography
      WHERE "latitude" IS NOT NULL
        AND "longitude" IS NOT NULL
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_kitchens_location"
      ON "kitchens"
      USING GIST ("location")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_kitchens_location"`);
    await queryRunner.query(`ALTER TABLE "kitchens" DROP COLUMN "location"`);
    await queryRunner.query(`ALTER TABLE "kitchens" DROP COLUMN "is_open"`);
  }
}
