import { MongooseModule, MongooseModuleOptions } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Module, OnModuleDestroy } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

let mongod: MongoMemoryServer;

export const rootMongooseTestModule = (options: MongooseModuleOptions = {}) =>
  MongooseModule.forRootAsync({
    useFactory: async () => {
      mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      return {
        uri,
        ...options,
      };
    },
  });

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), rootMongooseTestModule()],
  exports: [ConfigModule, MongooseModule],
})
export class TestModule implements OnModuleDestroy {
  async onModuleDestroy() {
    await mongod.stop();
  }
}
