import { Module } from '@nestjs/common';
import { WorkspacesController } from './workspaces.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [WorkspacesController],
})
export class WorkspacesModule {}
