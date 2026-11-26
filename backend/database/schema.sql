CREATE DATABASE IF NOT EXISTS library_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE library_management;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT NOT NULL AUTO_INCREMENT,
  username VARCHAR(80) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_username (username)
);

CREATE TABLE IF NOT EXISTS books (
  id BIGINT NOT NULL AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  author VARCHAR(160) NOT NULL,
  isbn VARCHAR(32) NOT NULL,
  category VARCHAR(80) NOT NULL,
  total_copies INT NOT NULL,
  available_copies INT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_books_isbn (isbn),
  CONSTRAINT chk_books_copies CHECK (total_copies >= 0 AND available_copies >= 0 AND available_copies <= total_copies)
);

CREATE TABLE IF NOT EXISTS students (
  id BIGINT NOT NULL AUTO_INCREMENT,
  name VARCHAR(140) NOT NULL,
  student_code VARCHAR(40) NOT NULL,
  email VARCHAR(180) NOT NULL,
  phone VARCHAR(40),
  course VARCHAR(120),
  PRIMARY KEY (id),
  UNIQUE KEY uk_students_student_code (student_code),
  UNIQUE KEY uk_students_email (email)
);

CREATE TABLE IF NOT EXISTS issued_books (
  id BIGINT NOT NULL AUTO_INCREMENT,
  book_id BIGINT NOT NULL,
  student_id BIGINT NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(16) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_issued_status_due_date (status, due_date),
  CONSTRAINT fk_issued_books_book FOREIGN KEY (book_id) REFERENCES books (id),
  CONSTRAINT fk_issued_books_student FOREIGN KEY (student_id) REFERENCES students (id),
  CONSTRAINT chk_issued_books_status CHECK (status IN ('ISSUED', 'RETURNED')),
  CONSTRAINT chk_issued_books_dates CHECK (due_date >= issue_date)
);

CREATE TABLE IF NOT EXISTS `returns` (
  id BIGINT NOT NULL AUTO_INCREMENT,
  issued_book_id BIGINT NOT NULL,
  return_date DATE NOT NULL,
  fine DECIMAL(8, 2) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_returns_issued_book (issued_book_id),
  CONSTRAINT fk_returns_issued_book FOREIGN KEY (issued_book_id) REFERENCES issued_books (id),
  CONSTRAINT chk_returns_fine CHECK (fine >= 0)
);
