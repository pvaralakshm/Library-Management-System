package com.bookwise.library.dto;

import com.bookwise.library.entity.ReturnRecord;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ReturnDto(Long id, Long issueId, String bookTitle, String studentName, LocalDate issueDate, LocalDate returnDate, BigDecimal fine, String status) {
    public static ReturnDto from(ReturnRecord record) {
        var issue = record.getIssuedBook();
        return new ReturnDto(record.getId(), issue.getId(), issue.getBook().getTitle(), issue.getStudent().getName(),
            issue.getIssueDate(), record.getReturnDate(), record.getFine(), "RETURNED");
    }
}
