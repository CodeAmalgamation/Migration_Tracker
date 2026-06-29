package com.nadc.tracker.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.ArrayList;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class TemplateTask {
    private String title;
    private String description;
    private String priority;
    private String assignedTo;
    private List<String> environments = new ArrayList<>();
    private String notes;
    private String command;
    private String expectedOutput;
    private String rollbackAction;
    private List<TemplateTask> subtasks = new ArrayList<>();

    @JsonAlias("dependsOn")
    private List<String> dependencies = new ArrayList<>();

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }

    public List<String> getEnvironments() { return environments; }
    public void setEnvironments(List<String> environments) { this.environments = environments != null ? environments : new ArrayList<>(); }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getCommand() { return command; }
    public void setCommand(String command) { this.command = command; }

    public String getExpectedOutput() { return expectedOutput; }
    public void setExpectedOutput(String expectedOutput) { this.expectedOutput = expectedOutput; }

    public String getRollbackAction() { return rollbackAction; }
    public void setRollbackAction(String rollbackAction) { this.rollbackAction = rollbackAction; }

    public List<TemplateTask> getSubtasks() { return subtasks; }
    public void setSubtasks(List<TemplateTask> subtasks) { this.subtasks = subtasks != null ? subtasks : new ArrayList<>(); }

    public List<String> getDependencies() { return dependencies; }
    public void setDependencies(List<String> dependencies) { this.dependencies = dependencies != null ? dependencies : new ArrayList<>(); }
}
