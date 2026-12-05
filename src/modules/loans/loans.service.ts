import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { BooksService } from '../books/books.service.js';
import { MembersService } from '../members/members.service.js';

/** Kontrak data Peminjaman. returnDate null = masih dipinjam. */
export interface Loan {
  id: number;
  bookId: number;
  memberId: number;
  loanDate: string;
  returnDate: string | null;
}

const MAX_ACTIVE_LOANS = 3;

/**
 * LoansService: business logic peminjaman. Memakai BooksService dan
 * MembersService lewat dependency injection (bukan new manual).
 */
@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);
  private loans: Loan[] = [];

  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  findAll(): Loan[] {
    return this.loans;
  }

  /** Nilai plus: daftar peminjaman aktif milik satu member. */
  findActiveByMember(memberId: number): Loan[] {
    this.membersService.findOne(memberId); // 404 bila member tidak ada
    return this.loans.filter(
      (l) => l.memberId === memberId && l.returnDate === null,
    );
  }

  create(bookId: number, memberId: number): Loan {
    // Validasi: member dan buku harus ada (404 otomatis dari findOne)
    const member = this.membersService.findOne(memberId);
    const book = this.booksService.findOne(bookId);

    // Validasi: stok buku harus > 0
    if (book.stock <= 0) {
      this.logger.warn(`Peminjaman ditolak: stok "${book.title}" habis`);
      throw new BadRequestException(`Stok buku "${book.title}" habis`);
    }

    // Nilai plus: maksimal 3 buku aktif per member
    const activeCount = this.findActiveByMember(memberId).length;
    if (activeCount >= MAX_ACTIVE_LOANS) {
      this.logger.warn(`Peminjaman ditolak: ${member.name} sudah ${activeCount} buku`);
      throw new BadRequestException(
        `Member sudah meminjam ${MAX_ACTIVE_LOANS} buku (batas maksimal)`,
      );
    }

    this.booksService.decreaseStock(bookId);

    const loan: Loan = {
      id: this.loans.length + 1,
      bookId,
      memberId,
      loanDate: new Date().toISOString(),
      returnDate: null,
    };
    this.loans.push(loan);
    this.logger.log(`${member.name} meminjam "${book.title}" (loan #${loan.id})`);
    return loan;
  }

  /** Nilai plus: pengembalian buku, stok bertambah kembali. */
  returnBook(id: number): Loan {
    const loan = this.loans.find((l) => l.id === id);
    if (!loan) {
      throw new NotFoundException(`Peminjaman dengan id ${id} tidak ditemukan`);
    }
    if (loan.returnDate !== null) {
      throw new BadRequestException('Buku ini sudah dikembalikan');
    }
    loan.returnDate = new Date().toISOString();
    this.booksService.increaseStock(loan.bookId);
    this.logger.log(`Loan #${loan.id} dikembalikan`);
    return loan;
  }
}