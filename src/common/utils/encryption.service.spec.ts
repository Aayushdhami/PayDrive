import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EncryptionService } from './encryption.service';

describe('EncryptionService', () => {
  let service: EncryptionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EncryptionService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('c58004beb9f249a7e36154581e7bbccd0d11f180c44a66bd5ba22ce3de1373dc'),
          },
        },
      ],
    }).compile();

    service = module.get<EncryptionService>(EncryptionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should encrypt and decrypt correctly', () => {
    const text = '4111222233334444';
    const encrypted = service.encrypt(text);
    expect(encrypted).not.toBe(text);
    expect(encrypted.split(':')).toHaveLength(3);

    const decrypted = service.decrypt(encrypted);
    expect(decrypted).toBe(text);
  });

  it('should mask card number correctly', () => {
    const pan = '4111222233334444';
    const masked = service.maskCardNumber(pan);
    expect(masked).toBe('************4444');
  });

  it('should validate Luhn algorithm correctly', () => {
    expect(service.validateLuhn('4111111111111111')).toBe(true);
    expect(service.validateLuhn('4111222233334445')).toBe(false);
  });
});
