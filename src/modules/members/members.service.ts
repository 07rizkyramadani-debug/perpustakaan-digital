import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

export type MemberType = 'mahasiswa' | 'dosen' | 'umum';

/** Kontrak data Anggota. */
export interface Member {
  id: number;
  name: string;
  email: string;
  memberType: MemberType;
}

/** MembersService: business logic pengelolaan anggota (in-memory). */
@Injectable()
export class MembersService {
  private members: Member[] = [
    { id: 1, name: 'Rizky Dwi', email: 'rizky@example.com', memberType: 'mahasiswa' },
    { id: 2, name: 'Dewi Anggraini', email: 'dewi@example.com', memberType: 'dosen' },
  ];

  findAll(): Member[] {
    return this.members;
  }

  findOne(id: number): Member {
    const member = this.members.find((m) => m.id === id);
    if (!member) {
      throw new NotFoundException(`Member dengan id ${id} tidak ditemukan`);
    }
    return member;
  }

  create(data: Omit<Member, 'id'>): Member {
    const validTypes: MemberType[] = ['mahasiswa', 'dosen', 'umum'];
    if (!data.name || !data.email) {
      throw new BadRequestException('name dan email wajib diisi');
    }
    if (!validTypes.includes(data.memberType)) {
      throw new BadRequestException(
        'memberType harus: mahasiswa, dosen, atau umum',
      );
    }
    const newMember: Member = { id: this.members.length + 1, ...data };
    this.members.push(newMember);
    return newMember;
  }
}