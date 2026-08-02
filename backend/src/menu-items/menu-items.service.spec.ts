import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Kitchen } from '../kitchens/entities/kitchen.entity';
import { MenuItem } from './entities/menu-item.entity';
import { MenuItemsService } from './menu-items.service';

describe('MenuItemsService', () => {
  let service: MenuItemsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MenuItemsService,
        {
          provide: getRepositoryToken(MenuItem),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
          } satisfies Partial<Repository<MenuItem>>,
        },
        {
          provide: getRepositoryToken(Kitchen),
          useValue: {
            findOne: jest.fn(),
          } satisfies Partial<Repository<Kitchen>>,
        },
      ],
    }).compile();

    service = module.get<MenuItemsService>(MenuItemsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
