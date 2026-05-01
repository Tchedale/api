import { Test, TestingModule } from '@nestjs/testing';
import { LoggerWinstonService } from '../logger/logger.service';

describe('LoggerWinstonService', () => {
  let service: LoggerWinstonService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LoggerWinstonService],
    }).compile();

    service = module.get<LoggerWinstonService>(LoggerWinstonService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should have all logging methods', () => {
    expect(service.log).toBeDefined();
    expect(service.error).toBeDefined();
    expect(service.warn).toBeDefined();
    expect(service.debug).toBeDefined();
    expect(service.verbose).toBeDefined();
  });

  it('should log messages without error', () => {
    expect(() => {
      service.log('Test message', 'TestContext');
    }).not.toThrow();
  });

  it('should log errors without error', () => {
    expect(() => {
      service.error('Error message', 'stack trace', 'TestContext');
    }).not.toThrow();
  });

  it('should log warnings without error', () => {
    expect(() => {
      service.warn('Warning message', 'TestContext');
    }).not.toThrow();
  });
});
