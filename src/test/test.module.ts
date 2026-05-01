import { Module } from '@nestjs/common';
import { TestController } from './test.testcontroller';

@Module({
  controllers: [TestController],
})
export class TestModule {}
