import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { MembersService, type Member } from './members.service.js';

/** MembersController: GET /members, GET /members/:id, POST /members. */
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Get()
  findAll(): Member[] {
    return this.membersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Member {
    return this.membersService.findOne(id);
  }

  @Post()
  create(@Body() dto: Omit<Member, 'id'>): Member {
    return this.membersService.create(dto);
  }
}