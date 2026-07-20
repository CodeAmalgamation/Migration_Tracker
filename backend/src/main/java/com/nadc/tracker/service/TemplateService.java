package com.nadc.tracker.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.dataformat.yaml.YAMLFactory;
import com.nadc.tracker.dto.*;
import com.nadc.tracker.exception.BusinessException;
import com.nadc.tracker.model.Task;
import com.nadc.tracker.model.TaskPriority;
import com.nadc.tracker.model.TaskStatus;
import com.nadc.tracker.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TemplateService {

    private final TaskRepository taskRepository;
    private final ObjectMapper jsonMapper;
    private final ObjectMapper yamlMapper;

    private byte[] lastTemplateBytes;
    private boolean lastTemplateWasYaml;

    public TemplateService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
        this.jsonMapper = new ObjectMapper().findAndRegisterModules();
        this.yamlMapper = new ObjectMapper(new YAMLFactory()).findAndRegisterModules();
    }

    @Transactional
    public UploadResult processUpload(byte[] content, String filename) {
        lastTemplateBytes = content;
        lastTemplateWasYaml = filename != null && (filename.endsWith(".yml") || filename.endsWith(".yaml"));

        TemplateFile template = parse(content, lastTemplateWasYaml);
        List<TemplateFile.PhaseData> phaseList = template.toPhaseList();

        int created = 0, updated = 0;
        List<String> warnings = new ArrayList<>();

        for (TemplateFile.PhaseData pd : phaseList) {
            if (pd.getPhase() < 1 || pd.getPhase() > 3) {
                warnings.add("Skipped phase " + pd.getPhase() + " — must be 1, 2, or 3");
                continue;
            }
            if (pd.getTasks() == null || pd.getTasks().isEmpty()) continue;

            // First pass: upsert all tasks (subtasks recursively)
            Map<String, Task> titleToTask = new LinkedHashMap<>();
            for (int i = 0; i < pd.getTasks().size(); i++) {
                TemplateTask tt = pd.getTasks().get(i);
                if (tt.getTitle() == null || tt.getTitle().isBlank()) {
                    warnings.add("Skipped task with no title at position " + i);
                    continue;
                }
                UpsertResult r = upsertTask(tt, pd.getPhase(), null, i, titleToTask, warnings);
                created += r.created;
                updated += r.updated;
            }

            // Second pass: link dependencies by title
            linkDependencies(pd.getTasks(), titleToTask, warnings);
        }

        return new UploadResult(created, updated, warnings);
    }

    @Transactional
    public void resetAll() {
        List<Task> roots = taskRepository.findByParentIsNull();
        taskRepository.deleteAll(roots);
    }

    @Transactional
    public UploadResult resetAndReload() {
        if (lastTemplateBytes == null) {
            throw new BusinessException("No template has been uploaded in this session. Upload a template first.");
        }
        resetAll();
        return processUpload(lastTemplateBytes, lastTemplateWasYaml ? "template.yaml" : "template.json");
    }

    public Map<String, Object> exportAll() {
        List<Task> allRoots = taskRepository.findByParentIsNull();
        List<Task> phase1 = allRoots.stream().filter(t -> t.getPhase() == 1).toList();
        List<Task> phase2 = allRoots.stream().filter(t -> t.getPhase() == 2).toList();
        List<Task> phase3 = allRoots.stream().filter(t -> t.getPhase() == 3).toList();

        Map<String, Object> export = new LinkedHashMap<>();
        export.put("exportedAt", LocalDateTime.now().toString());
        export.put("phases", List.of(
            buildPhaseExport(1, phase1),
            buildPhaseExport(2, phase2),
            buildPhaseExport(3, phase3)
        ));
        return export;
    }

    // --- Private helpers ---

    private record UpsertResult(int created, int updated) {}

    private UpsertResult upsertTask(TemplateTask tt, int phase, Task parent, int sortOrder,
                                     Map<String, Task> titleToTask, List<String> warnings) {
        int created = 0, updated = 0;

        Optional<Task> existing = parent == null
            ? taskRepository.findByTitleAndPhaseAndParentIsNull(tt.getTitle(), phase)
            : taskRepository.findByTitleAndPhaseAndParent(tt.getTitle(), phase, parent);

        Task task = existing.orElseGet(Task::new);
        boolean isNew = task.getId() == null;

        task.setTitle(tt.getTitle().trim());
        task.setDescription(tt.getDescription());
        task.setPhase(phase);
        task.setStatus(TaskStatus.NOT_STARTED);
        task.setPriority(parsePriority(tt.getPriority(), tt.getTitle(), warnings));
        task.setAssignedTo(tt.getAssignedTo());
        task.setEnvironments(normalizeEnvs(tt.getEnvironments()));
        task.setNotes(tt.getNotes());
        task.setCommand(tt.getCommand());
        task.setExpectedOutput(tt.getExpectedOutput());
        task.setRollbackAction(tt.getRollbackAction());
        task.setParent(parent);
        task.setSortOrder(sortOrder);

        task = taskRepository.save(task);
        titleToTask.put(tt.getTitle().trim().toLowerCase(), task);

        if (isNew) created++; else updated++;

        // Recurse into subtasks
        for (int i = 0; i < tt.getSubtasks().size(); i++) {
            TemplateTask sub = tt.getSubtasks().get(i);
            if (sub.getTitle() == null || sub.getTitle().isBlank()) {
                warnings.add("Skipped subtask with no title under '" + tt.getTitle() + "'");
                continue;
            }
            UpsertResult r = upsertTask(sub, phase, task, i, titleToTask, warnings);
            created += r.created;
            updated += r.updated;
        }

        return new UpsertResult(created, updated);
    }

    private void linkDependencies(List<TemplateTask> tasks, Map<String, Task> titleToTask, List<String> warnings) {
        for (TemplateTask tt : tasks) {
            if (tt.getDependencies().isEmpty()) continue;
            Task task = titleToTask.get(tt.getTitle().trim().toLowerCase());
            if (task == null) continue;

            Set<Task> deps = new HashSet<>();
            for (String depTitle : tt.getDependencies()) {
                Task dep = titleToTask.get(depTitle.trim().toLowerCase());
                if (dep == null) {
                    warnings.add("Dependency not found: '" + depTitle + "' (referenced by '" + tt.getTitle() + "')");
                } else if (!dep.getId().equals(task.getId())) {
                    deps.add(dep);
                }
            }
            task.setDependencies(deps);
            taskRepository.save(task);
        }
    }

    private TemplateFile parse(byte[] content, boolean isYaml) {
        try {
            return isYaml
                ? yamlMapper.readValue(content, TemplateFile.class)
                : jsonMapper.readValue(content, TemplateFile.class);
        } catch (Exception e) {
            throw new BusinessException("Failed to parse template: " + e.getMessage());
        }
    }

    private TaskPriority parsePriority(String raw, String taskTitle, List<String> warnings) {
        if (raw == null || raw.isBlank()) return TaskPriority.MEDIUM;
        try {
            return TaskPriority.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            warnings.add("Unknown priority '" + raw + "' on task '" + taskTitle + "' — defaulted to MEDIUM");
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

    private Map<String, Object> buildPhaseExport(int phase, List<Task> tasks) {
        Map<String, Object> p = new LinkedHashMap<>();
        p.put("phase", phase);
        p.put("tasks", tasks.stream().map(this::taskToExportMap).toList());
        return p;
    }

    private Map<String, Object> taskToExportMap(Task task) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("title", task.getTitle());
        m.put("description", task.getDescription());
        m.put("priority", task.getPriority().name());
        m.put("assignedTo", task.getAssignedTo());
        m.put("environments", task.getEnvironments());
        m.put("notes", task.getNotes());
        m.put("status", task.getStatus().name());
        if (task.getCommand() != null)         m.put("command", task.getCommand());
        if (task.getExpectedOutput() != null)  m.put("expectedOutput", task.getExpectedOutput());
        if (task.getRollbackAction() != null)  m.put("rollbackAction", task.getRollbackAction());
        m.put("dependencies", task.getDependencies().stream().map(Task::getTitle).toList());
        m.put("subtasks", task.getSubtasks().stream().map(this::taskToExportMap).toList());
        return m;
    }
}
