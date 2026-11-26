package com.bookwise.library.repository;

import com.bookwise.library.entity.IssuedBook;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface IssuedBookRepository extends JpaRepository<IssuedBook, Long> {
    List<IssuedBook> findByStatusOrderByIssueDateDesc(String status);
    List<IssuedBook> findTop5ByOrderByIssueDateDesc();
    long countByStatus(String status);
    long countByBook_IdAndStatus(Long bookId, String status);
    long countByStudent_IdAndStatus(Long studentId, String status);
    long countByBook_Id(Long bookId);
    long countByStudent_Id(Long studentId);
    long countByStatusAndDueDateBefore(String status, java.time.LocalDate date);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select issue from IssuedBook issue where issue.id = :id")
    java.util.Optional<IssuedBook> findByIdForUpdate(@Param("id") Long id);
}
