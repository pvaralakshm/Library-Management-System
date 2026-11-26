package com.bookwise.library.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "issued_books", indexes = @Index(columnList = "status,dueDate"))
public class IssuedBook {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;
    @Column(nullable = false)
    private LocalDate issueDate;
    @Column(nullable = false)
    private LocalDate dueDate;
    @Column(nullable = false, length = 16)
    private String status;

    protected IssuedBook() {}
    public IssuedBook(Book book, Student student, LocalDate issueDate, LocalDate dueDate) {
        this.book = book; this.student = student; this.issueDate = issueDate; this.dueDate = dueDate; this.status = "ISSUED";
    }
    public Long getId() { return id; }
    public Book getBook() { return book; }
    public Student getStudent() { return student; }
    public LocalDate getIssueDate() { return issueDate; }
    public LocalDate getDueDate() { return dueDate; }
    public String getStatus() { return status; }
    public void markReturned() { this.status = "RETURNED"; }
}
