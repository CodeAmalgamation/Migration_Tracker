package com.nadc.tracker.service;

import com.nadc.tracker.dto.ReorderItem;
import com.nadc.tracker.dto.TaskRequest;
import com.nadc.tracker.dto.TaskResponse;
import com.nadc.tracker.exception.BusinessException;
import com.nadc.tracker.model.Task;
import com.nadc.tracker.model.TaskPriority;
import com.nadc.tracker.model.TaskStatus;
import com.nadc.tracker.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<TaskResponse> getPhase(int phase, String environment) {
        String env = (environment == null || environment.isBlank()) ? null : environment.trim().toUpperCase();
        return taskRepository.findRootTasksByPhaseAndEnvironment(phase, env)
            .stream().map(this::toResponse).toList();
    }

    public TaskResponse getById(Long id) {
        return toResponse(findOrThrow(id));
    }

    public boolean hasIncompleteTasksForPhase(int phase) {
        return taskRepository.countByPhaseAndStatusNotIn(
            phase, List.of(TaskStatus.COMPLETED, TaskStatus.SKIPPED)) > 0;
    }

    @Transactional
    public TaskResponse create(TaskRequest req) {
        validateRequest(req);
        Task task = new Task();
        applyFields(task, req);

        if (req.getParentId() != null) {
            Task parent = findOrThrow(req.getParentId());
            checkDepthLimit(parent);
            task.setParent(parent);
            task.setPhase(parent.getPhase());
            task.setSortOrder(taskRepository.findMaxSortOrderForSubtasks(parent) + 1);
        } else {
            task.setSortOrder(taskRepository.findMaxSortOrderForRootTasks(req.getPhase()) + 1);
        }

        task = taskRepository.save(task);
        linkDependencies(task, req.getDependencyIds());
        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public void reorder(List<ReorderItem> items) {
        for (ReorderItem item : items) {
            Task task = findOrThrow(item.getId());
            task.setSortOrder(item.getSortOrder());
            taskRepository.save(task);
        }
    }

    @Transactional
    public TaskResponse update(Long id, TaskRequest req) {
        validateRequest(req);
        Task task = findOrThrow(id);
        applyFields(task, req);

        if (req.getParentId() != null) {
            if (req.getParentId().equals(id)) throw new BusinessException("A task cannot be its own parent");
            Task parent = findOrThrow(req.getParentId());
            checkDepthLimit(parent);
            task.setParent(parent);
        } else {
            task.setParent(null);
        }

        linkDependencies(task, req.getDependencyIds());
        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public void delete(Long id) {
        taskRepository.delete(findOrThrow(id));
    }

    // --- Private helpers ---

    private Task findOrThrow(Long id) {
        return taskRepository.findById(id)
            .orElseThrow(() -> new BusinessException("Task not found: " + id));
    }

    private void validateRequest(TaskRequest req) {
        if (req.getStatus() == TaskStatus.BLOCKED
                && (req.getNotes() == null || req.getNotes().isBlank())) {
            throw new BusinessException("Notes cannot be empty when status is BLOCKED");
        }
    }

    private void applyFields(Task task, TaskRequest req) {
        task.setTitle(req.getTitle());
        task.setDescription(req.getDescription());
        task.setPhase(req.getPhase());
        task.setStatus(req.getStatus() != null ? req.getStatus() : TaskStatus.NOT_STARTED);
        task.setPriority(req.getPriority() != null ? req.getPriority() : TaskPriority.MEDIUM);
        task.setAssignedTo(req.getAssignedTo());
        task.setEnvironments(req.getEnvironments() != null ? req.getEnvironments() : new ArrayList<>());
        task.setNotes(req.getNotes());
        task.setSortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0);
        task.setStartDate(req.getStartDate());
        task.setCommand(req.getCommand());
        task.setExpectedOutput(req.getExpectedOutput());
        task.setRollbackAction(req.getRollbackAction());
    }

    private void checkDepthLimit(Task parent) {
        int depth = 0;
        Task current = parent;
        while (current != null) {
            depth++;
            current = current.getParent();
        }
        if (depth >= 3) {
            throw new BusinessException("Maximum subtask nesting depth of 3 exceeded");
        }
    }

    private void linkDependencies(Task task, Set<Long> depIds) {
        Set<Task> deps = new HashSet<>();
        if (depIds != null) {
            for (Long depId : depIds) {
                if (depId.equals(task.getId())) {
                    throw new BusinessException("A task cannot depend on itself");
                }
                deps.add(findOrThrow(depId));
            }
        }
        task.setDependencies(deps);
    }

    private TaskResponse toResponse(Task task) {
        List<TaskResponse> subtaskResponses = task.getSubtasks().stream()
            .map(this::toResponse)
            .toList();

        TaskResponse.SubtaskProgress progress = null;
        if (!task.getSubtasks().isEmpty()) {
            int total = task.getSubtasks().size();
            int done = (int) task.getSubtasks().stream()
                .filter(s -> s.getStatus() == TaskStatus.COMPLETED || s.getStatus() == TaskStatus.SKIPPED)
                .count();
            progress = new TaskResponse.SubtaskProgress(done, total);
        }

        List<TaskResponse.DependencyInfo> depInfos = task.getDependencies().stream()
            .map(d -> new TaskResponse.DependencyInfo(d.getId(), d.getTitle(), d.getStatus()))
            .toList();

        boolean hasWarning = task.getDependencies().stream()
            .anyMatch(d -> d.getStatus() != TaskStatus.COMPLETED && d.getStatus() != TaskStatus.SKIPPED);

        return new TaskResponse(
            task.getId(),
            task.getTitle(),
            task.getDescription(),
            task.getPhase(),
            task.getStatus(),
            task.getPriority(),
            task.getAssignedTo(),
            task.getEnvironments(),
            task.getNotes(),
            task.getParent() != null ? task.getParent().getId() : null,
            task.getSortOrder(),
            task.getStartDate(),
            task.getCommand(),
            task.getExpectedOutput(),
            task.getRollbackAction(),
            subtaskResponses,
            progress,
            depInfos,
            hasWarning,
            task.getCreatedAt(),
            task.getLastUpdated()
        );
    }
}
