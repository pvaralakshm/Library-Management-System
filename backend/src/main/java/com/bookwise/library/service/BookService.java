package com.bookwise.library.service;

import com.bookwise.library.dto.BookDto;
import com.bookwise.library.dto.BookRequest;
import com.bookwise.library.entity.Book;
import com.bookwise.library.exception.ApiException;
import com.bookwise.library.repository.BookRepository;
import com.bookwise.library.repository.IssuedBookRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class BookService {
    private final BookRepository books;
    private final IssuedBookRepository issues;
    public BookService(BookRepository books, IssuedBookRepository issues) { this.books = books; this.issues = issues; }

    @Transactional(readOnly = true)
    public List<BookDto> list() { return books.findAll().stream().map(BookDto::from).toList(); }

    @Transactional
    public BookDto create(BookRequest request) {
        if (books.findByIsbn(request.isbn()).isPresent()) throw new ApiException(HttpStatus.CONFLICT, "A book with this ISBN already exists.");
        return BookDto.from(books.save(new Book(request.title(), request.author(), request.isbn(), request.category(), request.totalCopies())));
    }

    @Transactional
    public BookDto update(Long id, BookRequest request) {
        Book book = find(id);
        books.findByIsbn(request.isbn()).filter(existing -> !existing.getId().equals(id))
            .ifPresent(existing -> { throw new ApiException(HttpStatus.CONFLICT, "A book with this ISBN already exists."); });
        long onLoan = book.getTotalCopies() - book.getAvailableCopies();
        if (request.totalCopies() < onLoan) throw new ApiException(HttpStatus.CONFLICT, "Total copies cannot be lower than the number currently on loan.");
        book.update(request.title(), request.author(), request.isbn(), request.category(), request.totalCopies());
        return BookDto.from(book);
    }

    @Transactional
    public void delete(Long id) {
        Book book = find(id);
        if (issues.countByBook_Id(id) > 0) throw new ApiException(HttpStatus.CONFLICT, "This book has circulation history and cannot be deleted.");
        books.delete(book);
    }

    public Book find(Long id) {
        return books.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Book not found."));
    }

    public Book findForUpdate(Long id) {
        return books.findByIdForUpdate(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Book not found."));
    }
}
