package com.nadc.tracker.controller;

import com.nadc.tracker.model.PhaseDependency;
import com.nadc.tracker.service.PhaseDependencyService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/phase-dependencies")
public class PhaseDependencyController {

    private final PhaseDependencyService service;

    public PhaseDependencyController(PhaseDependencyService service) {
        this.service = service;
    }

    @GetMapping
    public List<PhaseDependency> getAll() {
        return service.getAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PhaseDependency> add(@RequestBody Map<String, Integer> body) {
        Integer phase          = body.get("phase");
        Integer dependsOnPhase = body.get("dependsOnPhase");
        if (phase == null || dependsOnPhase == null) {
            throw new com.nadc.tracker.exception.BusinessException("Fields 'phase' and 'dependsOnPhase' are required");
        }
        return ResponseEntity.status(201).body(service.add(phase, dependsOnPhase));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
