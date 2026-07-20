package com.nadc.tracker.controller;

import com.nadc.tracker.model.PhaseExternalDep;
import com.nadc.tracker.service.PhaseExternalDepService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/phase-external-deps")
public class PhaseExternalDepController {

    private final PhaseExternalDepService service;

    public PhaseExternalDepController(PhaseExternalDepService service) {
        this.service = service;
    }

    // Any authenticated user can view
    @GetMapping
    public List<PhaseExternalDep> getAll() {
        return service.getAll();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PRIVILEGED')")
    public ResponseEntity<PhaseExternalDep> create(@RequestBody Map<String, Object> body) {
        int phase = ((Number) body.get("phase")).intValue();
        String name = (String) body.get("name");
        return ResponseEntity.status(201).body(service.create(phase, name));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRIVILEGED')")
    public PhaseExternalDep update(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.update(id, body.get("name"), body.get("status"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PRIVILEGED')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
