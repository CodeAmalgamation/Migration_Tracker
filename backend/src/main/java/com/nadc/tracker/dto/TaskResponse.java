package com.nadc.tracker.dto;

import com.nadc.tracker.model.TaskPriority;
import com.nadc.tracker.model.TaskStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record TaskResponse(
    Long id,
    String title,
    String description,
    int phase,
    TaskStatus status,
    TaskPriority priority,
    String assignedTo,
    List<String> environments,
    String notes,
    Long parentId,
    int sortOrder,
    LocalDate startDate,
    String command,
    String expectedOutput,
    String rollbackAction,
    List<TaskResponse> subtasks,
    SubtaskProgress subtaskProgress,
    List<DependencyInfo> dependencies,
    boolean hasDependencyWarning,
    LocalDateTime createdAt,
    LocalDateTime lastUpdated
) {
    public record SubtaskProgress(int completed, int total) {}
    public record DependencyInfo(Long id, String title, TaskStatus status) {}
}
