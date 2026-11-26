package com.bookwise.library.dto;

import java.util.List;

public record DashboardDto(long totalBooks, long totalStudents, long issuedBooks, long availableBooks, long overdueBooks, List<RecentActivityDto> recentActivities) {}
