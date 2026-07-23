package com.nadc.tracker.dto;

import java.util.List;

public class TaskSyncResult {

    private final int created;
    private final int updated;
    private final int unchanged;
    private final List<OrphanedTask> orphaned;

    public TaskSyncResult(int created, int updated, int unchanged, List<OrphanedTask> orphaned) {
        this.created = created;
        this.updated = updated;
        this.unchanged = unchanged;
        this.orphaned = orphaned;
    }

    public int getCreated() { return created; }
    public int getUpdated() { return updated; }
    public int getUnchanged() { return unchanged; }
    public List<OrphanedTask> getOrphaned() { return orphaned; }

    public static class OrphanedTask {
        private final Long id;
        private final String title;

        public OrphanedTask(Long id, String title) {
            this.id = id;
            this.title = title;
        }

        public Long getId() { return id; }
        public String getTitle() { return title; }
    }
}
