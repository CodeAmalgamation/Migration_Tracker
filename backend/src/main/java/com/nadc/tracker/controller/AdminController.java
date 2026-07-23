package com.nadc.tracker.controller;

import com.nadc.tracker.dto.TaskSyncRequest;
import com.nadc.tracker.dto.TaskSyncResult;
import com.nadc.tracker.dto.UploadResult;
import com.nadc.tracker.service.TaskSyncService;
import com.nadc.tracker.service.TemplateService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final TemplateService templateService;
    private final TaskSyncService taskSyncService;

    public AdminController(TemplateService templateService, TaskSyncService taskSyncService) {
        this.templateService = templateService;
        this.taskSyncService = taskSyncService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadResult> upload(@RequestParam("file") MultipartFile file) throws Exception {
        if (file.isEmpty()) return ResponseEntity.badRequest().build();
        UploadResult result = templateService.processUpload(file.getBytes(), file.getOriginalFilename());
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/reset")
    public ResponseEntity<Void> reset() {
        templateService.resetAll();
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reset-reload")
    public ResponseEntity<UploadResult> resetAndReload() {
        return ResponseEntity.ok(templateService.resetAndReload());
    }

    @GetMapping("/export")
    public ResponseEntity<Map<String, Object>> export() {
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_JSON)
            .body(templateService.exportAll());
    }

    @PostMapping("/sync-tasks")
    public ResponseEntity<TaskSyncResult> syncTasks(@RequestBody TaskSyncRequest request) {
        return ResponseEntity.ok(taskSyncService.sync(request));
    }
}
