package com.nadc.tracker.controller;

import com.nadc.tracker.dto.ReorderItem;
import com.nadc.tracker.dto.TaskRequest;
import com.nadc.tracker.dto.TaskResponse;
import com.nadc.tracker.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public List<TaskResponse> getByPhase(
        @RequestParam int phase,
        @RequestParam(required = false) String environment
    ) {
        return taskService.getPhase(phase, environment);
    }

    @GetMapping("/{id}")
    public TaskResponse getById(@PathVariable Long id) {
        return taskService.getById(id);
    }

    @GetMapping("/phase-status")
    public Map<String, Boolean> phaseStatus(@RequestParam int phase) {
        return Map.of("hasIncomplete", taskService.hasIncompleteTasksForPhase(phase));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PRIVILEGED')")
    public ResponseEntity<TaskResponse> create(@Valid @RequestBody TaskRequest req) {
        return ResponseEntity.status(201).body(taskService.create(req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRIVILEGED')")
    public TaskResponse update(@PathVariable Long id, @Valid @RequestBody TaskRequest req) {
        return taskService.update(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        taskService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/reorder")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRIVILEGED')")
    public ResponseEntity<Void> reorder(@RequestBody List<ReorderItem> items) {
        taskService.reorder(items);
        return ResponseEntity.noContent().build();
    }
}
