import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Kitchen } from './entities/kitchen.entity';
import { KitchensService } from './kitchens.service';

describe('KitchensService', () => {
  let service: KitchensService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KitchensService,
        {
          provide: getRepositoryToken(Kitchen),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
          } satisfies Partial<Repository<Kitchen>>,
        },
      ],
    }).compile();

    service = module.get<KitchensService>(KitchensService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
