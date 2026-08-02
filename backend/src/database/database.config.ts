import { ConfigService } from '@nestjs/config';
import {
  DataSourceOptions,
  type LogLevel,
  type LoggerOptions,
} from 'typeorm';
import { Customer } from '../customers/entities/customer.entity';
import { Driver } from '../drivers/entities/driver.entity';
import { Kitchen } from '../kitchens/entities/kitchen.entity';
import { MenuItem } from '../menu-items/entities/menu-item.entity';
import { Order } from '../orders/entities/order.entity';
import { User } from '../users/entities/user.entity';

import { RegistrationRequest } from '../registrations/entities/registration-request.entity';
import { Promotion } from '../promotions/entities/promotion.entity';

const entities = [
  User,
  Customer,
  Kitchen,
  Driver,
  Order,
  MenuItem,
  Promotion,
  RegistrationRequest,
];

function resolveTypeOrmLogging(configService: ConfigService): LoggerOptions {
  const flag = configService.get<string>('TYPEORM_LOGGING')?.toLowerCase();
  if (flag === 'true' || flag === 'all') return true;
  if (flag === 'false' || flag === 'off') return false;

  // Dev default: no query spam — only errors / schema noise.
  const levels: LogLevel[] = ['error', 'warn', 'migration', 'schema'];
  return levels;
}

export function buildTypeOrmConfig(
  configService: ConfigService,
): DataSourceOptions {
  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  const databaseUrl = configService.get<string>('DATABASE_URL');

  const sharedOptions = {
    type: 'postgres' as const,
    entities,
    synchronize: !isProduction,
    logging: resolveTypeOrmLogging(configService),
  };

  if (databaseUrl) {
    return {
      ...sharedOptions,
      url: databaseUrl,
      ssl: { rejectUnauthorized: false },
    };
  }

  const dbSsl = configService.get<string>('DB_SSL', 'false') === 'true';

  return {
    ...sharedOptions,
    host: configService.get<string>('DB_HOST', 'localhost'),
    port: configService.get<number>('DB_PORT', 5432),
    username: configService.get<string>('DB_USERNAME', 'postgres'),
    password: configService.get<string>('DB_PASSWORD', 'postgres'),
    database: configService.get<string>('DB_NAME', 'kitchenazo'),
    ssl: dbSsl ? { rejectUnauthorized: false } : false,
  };
}
