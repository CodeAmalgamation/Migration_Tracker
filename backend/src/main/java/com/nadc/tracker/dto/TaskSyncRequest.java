package com.nadc.tracker.dto;

import java.util.ArrayList;
import java.util.List;

public class TaskSyncRequest {

    private int phase;
    private List<SyncTask> tasks = new ArrayList<>();

    public int getPhase() { return phase; }
    public void setPhase(int phase) { this.phase = phase; }

    public List<SyncTask> getTasks() { return tasks; }
    public void setTasks(List<SyncTask> tasks) { this.tasks = tasks; }

    public static class SyncTask {
        private String title;
        private String description;
        private String priority;
        private List<String> environments = new ArrayList<>();
        private String notes;
        private String command;
        private String expectedOutput;
        private String rollbackAction;
        private int sortOrder;
        private List<SyncTask> subtasks = new ArrayList<>();

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }

        public List<String> getEnvironments() { return environments; }
        public void setEnvironments(List<String> environments) { this.environments = environments; }

        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }

        public String getCommand() { return command; }
        public void setCommand(String command) { this.command = command; }

        public String getExpectedOutput() { return expectedOutput; }
        public void setExpectedOutput(String expectedOutput) { this.expectedOutput = expectedOutput; }

        public String getRollbackAction() { return rollbackAction; }
        public void setRollbackAction(String rollbackAction) { this.rollbackAction = rollbackAction; }

        public int getSortOrder() { return sortOrder; }
        public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }

        public List<SyncTask> getSubtasks() { return subtasks; }
        public void setSubtasks(List<SyncTask> subtasks) { this.subtasks = subtasks; }
    }
}
