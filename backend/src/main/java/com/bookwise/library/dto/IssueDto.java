package com.bookwise.library.dto;

import com.bookwise.library.entity.IssuedBook;
import java.time.LocalDate;

public record IssueDto(Long id, String bookTitle, String studentName, LocalDate issueDate, LocalDate dueDate, String status) {
    public static IssueDto from(IssuedBook issue, LocalDate today) {
        String status = issue.getStatus().equals("ISSUED") && issue.getDueDate().isBefore(today) ? "OVERDUE" : issue.getStatus();
        return new IssueDto(issue.getId(), issue.getBook().getTitle(), issue.getStudent().getName(), issue.getIssueDate(), issue.getDueDate(), status);
    }
}
