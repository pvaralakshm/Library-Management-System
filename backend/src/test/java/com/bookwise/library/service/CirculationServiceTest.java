package com.bookwise.library.service;

import com.bookwise.library.dto.IssueRequest;
import com.bookwise.library.dto.ReturnRequest;
import com.bookwise.library.entity.Book;
import com.bookwise.library.entity.IssuedBook;
import com.bookwise.library.entity.ReturnRecord;
import com.bookwise.library.entity.Student;
import com.bookwise.library.exception.ApiException;
import com.bookwise.library.repository.IssuedBookRepository;
import com.bookwise.library.repository.ReturnRecordRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CirculationServiceTest {
    @Mock private BookService bookService;
    @Mock private StudentService studentService;
    @Mock private IssuedBookRepository issues;
    @Mock private ReturnRecordRepository returns;
    private CirculationService service;

    @BeforeEach
    void setUp() {
        service = new CirculationService(bookService, studentService, issues, returns, new BigDecimal("0.50"));
    }

    @Test
    void issueRejectsBooksWithNoAvailableCopies() {
        Book book = new Book("The Library", "A. Writer", "123", "Fiction", 1);
        book.issueCopy();
        when(bookService.findForUpdate(4L)).thenReturn(book);
        when(studentService.find(8L)).thenReturn(new Student("Sam Reader", "STU-8", "sam@example.edu", null, null));

        ApiException error = assertThrows(ApiException.class, () -> service.issue(
            new IssueRequest(8L, 4L, LocalDate.now(), LocalDate.now().plusDays(14))));

        assertEquals(409, error.getStatus().value());
        verify(issues, never()).save(any());
    }

    @Test
    void returnCalculatesFineFromOverdueDaysAndRestoresAvailability() {
        Book book = new Book("The Library", "A. Writer", "123", "Fiction", 1);
        book.issueCopy();
        IssuedBook issue = new IssuedBook(book,
            new Student("Sam Reader", "STU-8", "sam@example.edu", null, null),
            LocalDate.now().minusDays(10), LocalDate.now().minusDays(3));
        when(issues.findByIdForUpdate(12L)).thenReturn(Optional.of(issue));
        when(returns.save(any(ReturnRecord.class))).thenAnswer(call -> call.getArgument(0));

        var result = service.returnBook(new ReturnRequest(12L, LocalDate.now()));

        assertEquals(new BigDecimal("1.50"), result.fine());
        assertEquals("RETURNED", result.status());
        assertEquals(1, book.getAvailableCopies());
    }
}
