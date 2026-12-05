import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

/** Kontrak data Buku. */
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  stock: number;
}

/**
 * BooksService: business logic pengelolaan data buku (in-memory).
 * Di-export oleh BooksModule agar bisa dipakai LoansService.
 */
@Injectable()
export class BooksService {
  private books: Book[] = [
    { id: 1, title: 'Belajar NestJS', author: 'Andi Wijaya', isbn: '978-111', stock: 5 },
    { id: 2, title: 'Pemrograman TypeScript', author: 'Budi Santoso', isbn: '978-222', stock: 2 },
    { id: 3, title: 'Basis Data Lanjut', author: 'Citra Lestari', isbn: '978-333', stock: 0 },
  ];

  findAll(): Book[] {
    return this.books;
  }

  findOne(id: number): Book {
    const book = this.books.find((b) => b.id === id);
    if (!book) {
      throw new NotFoundException(`Buku dengan id ${id} tidak ditemukan`);
    }
    return book;
  }

  create(data: Omit<Book, 'id'>): Book {
    if (!data.title || !data.author || !data.isbn) {
      throw new BadRequestException('title, author, dan isbn wajib diisi');
    }
    if (!Number.isInteger(data.stock) || data.stock < 0) {
      throw new BadRequestException('stock harus bilangan bulat >= 0');
    }
    const newBook: Book = { id: this.books.length + 1, ...data };
    this.books.push(newBook);
    return newBook;
  }

  /** Mengurangi stok 1 saat buku dipinjam. */
  decreaseStock(id: number): Book {
    const book = this.findOne(id);
    if (book.stock <= 0) {
      throw new BadRequestException(`Stok buku "${book.title}" habis`);
    }
    book.stock -= 1;
    return book;
  }

  /** Menambah stok 1 saat buku dikembalikan. */
  increaseStock(id: number): Book {
    const book = this.findOne(id);
    book.stock += 1;
    return book;
  }
}