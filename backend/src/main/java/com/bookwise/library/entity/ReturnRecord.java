package com.bookwise.library.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "returns")
public class ReturnRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "issued_book_id", nullable = false, unique = true)
    private IssuedBook issuedBook;
    @Column(nullable = false)
    private LocalDate returnDate;
    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal fine;

    protected ReturnRecord() {}
    public ReturnRecord(IssuedBook issuedBook, LocalDate returnDate, BigDecimal fine) {
        this.issuedBook = issuedBook; this.returnDate = returnDate; this.fine = fine;
    }
    public Long getId() { return id; }
    public IssuedBook getIssuedBook() { return issuedBook; }
    public LocalDate getReturnDate() { return returnDate; }
    public BigDecimal getFine() { return fine; }
}
