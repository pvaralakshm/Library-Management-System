package com.bookwise.library.service;

import com.bookwise.library.dto.*;
import com.bookwise.library.entity.IssuedBook;
import com.bookwise.library.entity.ReturnRecord;
import com.bookwise.library.exception.ApiException;
import com.bookwise.library.repository.IssuedBookRepository;
import com.bookwise.library.repository.ReturnRecordRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class CirculationService {
    private final BookService bookService;
    private final StudentService studentService;
    private final IssuedBookRepository issues;
    private final ReturnRecordRepository returns;
    private final BigDecimal finePerDay;

    public CirculationService(BookService bookService, StudentService studentService, IssuedBookRepository issues,
                              ReturnRecordRepository returns, @Value("${library.fine-per-day}") BigDecimal finePerDay) {
        this.bookService = bookService; this.studentService = studentService; this.issues = issues; this.returns = returns;
        this.finePerDay = finePerDay;
    }

    @Transactional(readOnly = true)
    public List<IssueDto> activeIssues() {
        return issues.findByStatusOrderByIssueDateDesc("ISSUED").stream().map(issue -> IssueDto.from(issue, LocalDate.now())).toList();
    }

    @Transactional
    public IssueDto issue(IssueRequest request) {
        if (request.dueDate().isBefore(request.issueDate())) throw new ApiException(HttpStatus.BAD_REQUEST, "Due date must be on or after the issue date.");
        var book = bookService.findForUpdate(request.bookId());
        var student = studentService.find(request.studentId());
        if (book.getAvailableCopies() < 1) throw new ApiException(HttpStatus.CONFLICT, "No copies of this book are currently available.");
        book.issueCopy();
        IssuedBook issue = issues.save(new IssuedBook(book, student, request.issueDate(), request.dueDate()));
        return IssueDto.from(issue, LocalDate.now());
    }

    @Transactional(readOnly = true)
    public List<ReturnDto> returnHistory() {
        return returns.findAllByOrderByReturnDateDesc().stream().map(ReturnDto::from).toList();
    }

    @Transactional
    public ReturnDto returnBook(ReturnRequest request) {
        IssuedBook issue = issues.findByIdForUpdate(request.issueId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Issue record not found."));
        if (issue.getStatus().equals("RETURNED")) throw new ApiException(HttpStatus.CONFLICT, "This book has already been returned.");
        if (request.returnDate().isBefore(issue.getIssueDate())) throw new ApiException(HttpStatus.BAD_REQUEST, "Return date cannot be before the issue date.");
        if (request.returnDate().isAfter(LocalDate.now())) throw new ApiException(HttpStatus.BAD_REQUEST, "Return date cannot be in the future.");
        long overdueDays = Math.max(0, ChronoUnit.DAYS.between(issue.getDueDate(), request.returnDate()));
        BigDecimal fine = finePerDay.multiply(BigDecimal.valueOf(overdueDays)).setScale(2, RoundingMode.HALF_UP);
        issue.markReturned();
        issue.getBook().returnCopy();
        return ReturnDto.from(returns.save(new ReturnRecord(issue, request.returnDate(), fine)));
    }
}
