package com.nadc.tracker.service;

import com.nadc.tracker.exception.BusinessException;
import com.nadc.tracker.model.PhaseExternalDep;
import com.nadc.tracker.repository.PhaseExternalDepRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class PhaseExternalDepService {

    private static final Set<String> VALID_STATUSES = Set.of("PENDING", "MET");

    private final PhaseExternalDepRepository repo;

    public PhaseExternalDepService(PhaseExternalDepRepository repo) {
        this.repo = repo;
    }

    public List<PhaseExternalDep> getAll() {
        return repo.findAllByOrderByPhaseAscIdAsc();
    }

    @Transactional
    public PhaseExternalDep create(int phase, String name) {
        validatePhase(phase);
        validateName(name);
        PhaseExternalDep dep = new PhaseExternalDep();
        dep.setPhase(phase);
        dep.setName(name.trim());
        dep.setStatus("PENDING");
        return repo.save(dep);
    }

    @Transactional
    public PhaseExternalDep update(Long id, String name, String status) {
        PhaseExternalDep dep = findOrThrow(id);
        if (name != null) {
            validateName(name);
            dep.setName(name.trim());
        }
        if (status != null) {
            if (!VALID_STATUSES.contains(status.toUpperCase())) {
                throw new BusinessException("Status must be PENDING or MET");
            }
            dep.setStatus(status.toUpperCase());
        }
        return repo.save(dep);
    }

    @Transactional
    public void delete(Long id) {
        repo.delete(findOrThrow(id));
    }

    private PhaseExternalDep findOrThrow(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new BusinessException("External dependency not found: " + id));
    }

    private void validatePhase(int phase) {
        if (phase < 1 || phase > 3) throw new BusinessException("Phase must be 1, 2, or 3");
    }

    private void validateName(String name) {
        if (name == null || name.isBlank()) throw new BusinessException("Name is required");
        if (name.trim().length() > 255) throw new BusinessException("Name must be 255 characters or fewer");
    }
}
