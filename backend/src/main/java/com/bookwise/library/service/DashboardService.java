package com.bookwise.library.service;

import com.bookwise.library.dto.DashboardDto;
import com.bookwise.library.dto.RecentActivityDto;
import com.bookwise.library.repository.BookRepository;
import com.bookwise.library.repository.IssuedBookRepository;
import com.bookwise.library.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;

@Service
public class DashboardService {
    private final BookRepository books;
    private final StudentRepository students;
    private final IssuedBookRepository issues;
    public DashboardService(BookRepository books, StudentRepository students, IssuedBookRepository issues) {
        this.books = books; this.students = students; this.issues = issues;
    }

    @Transactional(readOnly = true)
    public DashboardDto getDashboard() {
        long totalBooks = books.findAll().stream().mapToLong(book -> book.getTotalCopies()).sum();
        long availableBooks = books.findAll().stream().mapToLong(book -> book.getAvailableCopies()).sum();
        var recent = issues.findTop5ByOrderByIssueDateDesc().stream()
            .map(issue -> new RecentActivityDto(issue.getId(), issue.getBook().getTitle(), issue.getStudent().getName(),
                issue.getIssueDate(), issue.getStatus().equals("ISSUED") && issue.getDueDate().isBefore(LocalDate.now()) ? "OVERDUE" : issue.getStatus(), "Borrowed a book"))
            .toList();
        long issued = issues.countByStatus("ISSUED");
        long overdue = issues.countByStatusAndDueDateBefore("ISSUED", LocalDate.now());
        return new DashboardDto(totalBooks, students.count(), issued, availableBooks, overdue, recent);
    }

    @Transactional(readOnly = true)
    public java.util.Map<String, Long> getReport() {
        long total = books.findAll().stream().mapToLong(book -> book.getTotalCopies()).sum();
        long available = books.findAll().stream().mapToLong(book -> book.getAvailableCopies()).sum();
        long issued = issues.countByStatus("ISSUED");
        long overdue = issues.countByStatusAndDueDateBefore("ISSUED", LocalDate.now());
        return java.util.Map.of("totalBooks", total, "availableBooks", available, "issuedBooks", issued, "overdueBooks", overdue);
    }
}
