package com.bookwise.library.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "students", uniqueConstraints = {
    @UniqueConstraint(columnNames = "studentCode"), @UniqueConstraint(columnNames = "email")
})
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 140)
    private String name;
    @Column(nullable = false, unique = true, length = 40)
    private String studentCode;
    @Column(nullable = false, unique = true, length = 180)
    private String email;
    @Column(length = 40)
    private String phone;
    @Column(length = 120)
    private String course;

    protected Student() {}
    public Student(String name, String studentCode, String email, String phone, String course) {
        this.name = name; this.studentCode = studentCode; this.email = email; this.phone = phone; this.course = course;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getStudentCode() { return studentCode; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getCourse() { return course; }
    public void update(String name, String studentCode, String email, String phone, String course) {
        this.name = name; this.studentCode = studentCode; this.email = email; this.phone = phone; this.course = course;
    }
}
