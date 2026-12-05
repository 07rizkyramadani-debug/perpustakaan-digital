import { Module } from '@nestjs/common';
import { LoansController } from './loans.controller.js';
import { LoansService } from './loans.service.js';
import { BooksModule } from '../books/books.module.js';
import { MembersModule } from '../members/members.module.js';

/** LoansModule: mengimpor BooksModule dan MembersModule untuk validasi. */
@Module({
  imports: [BooksModule, MembersModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}