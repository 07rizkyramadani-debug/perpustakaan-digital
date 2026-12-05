import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
  HttpCode,
} from '@nestjs/common';
import { LoansService, type Loan } from './loans.service.js';

/** Bentuk body pembuatan peminjaman. */
interface CreateLoanDto {
  bookId: number;
  memberId: number;
}

/** LoansController: GET /loans, POST /loans, plus endpoint nilai plus. */
@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get()
  findAll(): Loan[] {
    return this.loansService.findAll();
  }

  @Get('member/:memberId/active')
  findActiveByMember(
    @Param('memberId', ParseIntPipe) memberId: number,
  ): Loan[] {
    return this.loansService.findActiveByMember(memberId);
  }

  @Post()
  create(@Body() dto: CreateLoanDto): Loan {
    return this.loansService.create(dto.bookId, dto.memberId);
  }

  @Post(':id/return')
  @HttpCode(200)
  returnBook(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.returnBook(id);
  }
}