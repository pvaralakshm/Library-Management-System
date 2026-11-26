package com.bookwise.library.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "books", uniqueConstraints = @UniqueConstraint(columnNames = "isbn"))
public class Book {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 200)
    private String title;
    @Column(nullable = false, length = 160)
    private String author;
    @Column(nullable = false, unique = true, length = 32)
    private String isbn;
    @Column(nullable = false, length = 80)
    private String category;
    @Column(nullable = false)
    private int totalCopies;
    @Column(nullable = false)
    private int availableCopies;

    protected Book() {}
    public Book(String title, String author, String isbn, String category, int totalCopies) {
        this.title = title; this.author = author; this.isbn = isbn; this.category = category;
        this.totalCopies = totalCopies; this.availableCopies = totalCopies;
    }
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getAuthor() { return author; }
    public String getIsbn() { return isbn; }
    public String getCategory() { return category; }
    public int getTotalCopies() { return totalCopies; }
    public int getAvailableCopies() { return availableCopies; }
    public void update(String title, String author, String isbn, String category, int totalCopies) {
        this.title = title; this.author = author; this.isbn = isbn; this.category = category;
        this.availableCopies += totalCopies - this.totalCopies; this.totalCopies = totalCopies;
    }
    public void issueCopy() {
        if (availableCopies < 1) throw new IllegalStateException("No copies of this book are currently available.");
        availableCopies--;
    }
    public void returnCopy() { availableCopies++; }
}
