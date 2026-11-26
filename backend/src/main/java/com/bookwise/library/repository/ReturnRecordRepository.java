package com.bookwise.library.repository;

import com.bookwise.library.entity.ReturnRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReturnRecordRepository extends JpaRepository<ReturnRecord, Long> {
    List<ReturnRecord> findAllByOrderByReturnDateDesc();
    long countByIssuedBook_Book_Id(Long bookId);
    long countByIssuedBook_Student_Id(Long studentId);
}
