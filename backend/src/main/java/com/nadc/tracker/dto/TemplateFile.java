package com.nadc.tracker.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.nadc.tracker.exception.BusinessException;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class TemplateFile {

    // Single-phase format: { "phase": 1, "tasks": [...] }
    private Integer phase;
    private List<TemplateTask> tasks;

    // Multi-phase format: { "phases": [{ "phase": 1, "tasks": [...] }, ...] }
    private List<PhaseData> phases;

    public List<PhaseData> toPhaseList() {
        if (phases != null && !phases.isEmpty()) return phases;
        if (phase != null && tasks != null) return List.of(new PhaseData(phase, tasks));
        throw new BusinessException("Template must have either 'phase'+'tasks' or a 'phases' array");
    }

    public Integer getPhase() { return phase; }
    public void setPhase(Integer phase) { this.phase = phase; }

    public List<TemplateTask> getTasks() { return tasks; }
    public void setTasks(List<TemplateTask> tasks) { this.tasks = tasks; }

    public List<PhaseData> getPhases() { return phases; }
    public void setPhases(List<PhaseData> phases) { this.phases = phases; }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class PhaseData {
        private int phase;
        private List<TemplateTask> tasks;

        public PhaseData() {}
        public PhaseData(int phase, List<TemplateTask> tasks) { this.phase = phase; this.tasks = tasks; }

        public int getPhase() { return phase; }
        public void setPhase(int phase) { this.phase = phase; }

        public List<TemplateTask> getTasks() { return tasks; }
        public void setTasks(List<TemplateTask> tasks) { this.tasks = tasks; }
    }
}
