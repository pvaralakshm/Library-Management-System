package com.bookwise.library.dto;

import com.bookwise.library.entity.Book;

public record BookDto(Long id, String title, String author, String isbn, String category, int totalCopies, int availableCopies) {
    public static BookDto from(Book book) {
        return new BookDto(book.getId(), book.getTitle(), book.getAuthor(), book.getIsbn(), book.getCategory(), book.getTotalCopies(), book.getAvailableCopies());
    }
}
