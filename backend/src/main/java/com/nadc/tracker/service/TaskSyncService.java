package com.nadc.tracker.service;

import com.nadc.tracker.dto.TaskSyncRequest;
import com.nadc.tracker.dto.TaskSyncResult;
import com.nadc.tracker.model.Task;
import com.nadc.tracker.model.TaskPriority;
import com.nadc.tracker.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class TaskSyncService {

    private final TaskRepository taskRepository;

    public TaskSyncService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Transactional
    public TaskSyncResult sync(TaskSyncRequest request) {
        int phase = request.getPhase();

        List<Task> existingRoots = taskRepository.findRootTasksByPhaseAndEnvironment(phase, null);
        Set<Long> existingIds = new HashSet<>();
        collectAllIds(existingRoots, existingIds);

        Set<Long> touchedIds = new HashSet<>();
        int[] counts = new int[3]; // [created, updated, unchanged]

        List<TaskSyncRequest.SyncTask> incoming = request.getTasks();
        if (incoming != null) {
            for (int i = 0; i < incoming.size(); i++) {
                TaskSyncRequest.SyncTask st = incoming.get(i);
                if (st.getTitle() == null || st.getTitle().isBlank()) continue;
                syncTask(st, phase, null, i, touchedIds, counts);
            }
        }

        List<TaskSyncResult.OrphanedTask> orphaned = new ArrayList<>();
        for (Long id : existingIds) {
            if (!touchedIds.contains(id)) {
                taskRepository.findById(id).ifPresent(t ->
                    orphaned.add(new TaskSyncResult.OrphanedTask(t.getId(), t.getTitle()))
                );
            }
        }

        return new TaskSyncResult(counts[0], counts[1], counts[2], orphaned);
    }

    private void collectAllIds(List<Task> tasks, Set<Long> ids) {
        for (Task t : tasks) {
            ids.add(t.getId());
            collectAllIds(t.getSubtasks(), ids);
        }
    }

    private void syncTask(TaskSyncRequest.SyncTask st, int phase, Task parent, int sortOrder,
                          Set<Long> touchedIds, int[] counts) {
        String title = st.getTitle().trim();

        Optional<Task> existing = parent == null
            ? taskRepository.findByTitleAndPhaseAndParentIsNull(title, phase)
            : taskRepository.findByTitleAndPhaseAndParent(title, phase, parent);

        Task task = existing.orElseGet(Task::new);
        boolean isNew = task.getId() == null;
        boolean changed = false;

        changed |= !Objects.equals(task.getTitle(), title);
        task.setTitle(title);

        String desc = nullify(st.getDescription());
        changed |= !Objects.equals(task.getDescription(), desc);
        task.setDescription(desc);

        TaskPriority priority = parsePriority(st.getPriority());
        changed |= task.getPriority() != priority;
        task.setPriority(priority);

        List<String> envs = normalizeEnvs(st.getEnvironments());
        changed |= !Objects.equals(task.getEnvironments(), envs);
        task.setEnvironments(envs);

        String notes = nullify(st.getNotes());
        changed |= !Objects.equals(task.getNotes(), notes);
        task.setNotes(notes);

        String cmd = nullify(st.getCommand());
        changed |= !Objects.equals(task.getCommand(), cmd);
        task.setCommand(cmd);

        String expectedOutput = nullify(st.getExpectedOutput());
        changed |= !Objects.equals(task.getExpectedOutput(), expectedOutput);
        task.setExpectedOutput(expectedOutput);

        String rollback = nullify(st.getRollbackAction());
        changed |= !Objects.equals(task.getRollbackAction(), rollback);
        task.setRollbackAction(rollback);

        changed |= !Objects.equals(task.getSortOrder(), sortOrder);
        task.setSortOrder(sortOrder);

        if (isNew) {
            task.setPhase(phase);
            task.setParent(parent);
        }

        task = taskRepository.save(task);
        touchedIds.add(task.getId());

        if (isNew) counts[0]++;
        else if (changed) counts[1]++;
        else counts[2]++;

        List<TaskSyncRequest.SyncTask> subtasks = st.getSubtasks();
        if (subtasks != null) {
            for (int i = 0; i < subtasks.size(); i++) {
                TaskSyncRequest.SyncTask sub = subtasks.get(i);
                if (sub.getTitle() == null || sub.getTitle().isBlank()) continue;
                syncTask(sub, phase, task, i, touchedIds, counts);
            }
        }
    }

    private String nullify(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private TaskPriority parsePriority(String raw) {
        if (raw == null || raw.isBlank()) return TaskPriority.MEDIUM;
        try {
            return TaskPriority.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return TaskPriority.MEDIUM;
        }
    }

    private List<String> normalizeEnvs(List<String> envs) {
        if (envs == null) return new ArrayList<>();
        return envs.stream()
            .filter(e -> e != null && !e.isBlank())
            .map(e -> e.trim().toUpperCase())
            .collect(Collectors.toList());
    }
}
