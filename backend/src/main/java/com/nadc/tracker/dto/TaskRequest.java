package com.nadc.tracker.dto;

import com.nadc.tracker.model.TaskPriority;
import com.nadc.tracker.model.TaskStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class TaskRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must be 255 characters or fewer")
    private String title;

    @Size(max = 2000, message = "Description must be 2000 characters or fewer")
    private String description;

    @NotNull(message = "Phase is required")
    @Min(value = 1, message = "Phase must be 1, 2, or 3")
    @Max(value = 3, message = "Phase must be 1, 2, or 3")
    private Integer phase;

    private TaskStatus status = TaskStatus.NOT_STARTED;
    private TaskPriority priority = TaskPriority.MEDIUM;

    @Size(max = 100, message = "Assigned to must be 100 characters or fewer")
    private String assignedTo;
    private List<String> environments = new ArrayList<>();

    @Size(max = 2000, message = "Notes must be 2000 characters or fewer")
    private String notes;
    private Long parentId;
    private Integer sortOrder = 0;

    // Phase 1
    private LocalDate startDate;

    // Phase 2
    @Size(max = 2000, message = "Command must be 2000 characters or fewer")
    private String command;
    @Size(max = 2000, message = "Expected output must be 2000 characters or fewer")
    private String expectedOutput;
    @Size(max = 2000, message = "Rollback action must be 2000 characters or fewer")
    private String rollbackAction;

    private Set<Long> dependencyIds = new HashSet<>();

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getPhase() { return phase; }
    public void setPhase(Integer phase) { this.phase = phase; }

    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }

    public TaskPriority getPriority() { return priority; }
    public void setPriority(TaskPriority priority) { this.priority = priority; }

    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }

    public List<String> getEnvironments() { return environments; }
    public void setEnvironments(List<String> environments) { this.environments = environments; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }

    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public String getCommand() { return command; }
    public void setCommand(String command) { this.command = command; }

    public String getExpectedOutput() { return expectedOutput; }
    public void setExpectedOutput(String expectedOutput) { this.expectedOutput = expectedOutput; }

    public String getRollbackAction() { return rollbackAction; }
    public void setRollbackAction(String rollbackAction) { this.rollbackAction = rollbackAction; }

    public Set<Long> getDependencyIds() { return dependencyIds; }
    public void setDependencyIds(Set<Long> dependencyIds) { this.dependencyIds = dependencyIds; }
}
