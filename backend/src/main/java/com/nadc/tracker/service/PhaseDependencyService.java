package com.nadc.tracker.service;

import com.nadc.tracker.exception.BusinessException;
import com.nadc.tracker.model.PhaseDependency;
import com.nadc.tracker.repository.PhaseDependencyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class PhaseDependencyService {

    private final PhaseDependencyRepository repo;

    public PhaseDependencyService(PhaseDependencyRepository repo) {
        this.repo = repo;
    }

    public List<PhaseDependency> getAll() {
        return repo.findAllByOrderByPhaseAscDependsOnPhaseAsc();
    }

    @Transactional
    public PhaseDependency add(int phase, int dependsOnPhase) {
        if (phase < 1 || phase > 3 || dependsOnPhase < 1 || dependsOnPhase > 3) {
            throw new BusinessException("Phase values must be between 1 and 3");
        }
        if (phase == dependsOnPhase) {
            throw new BusinessException("A phase cannot depend on itself");
        }
        if (repo.existsByPhaseAndDependsOnPhase(phase, dependsOnPhase)) {
            throw new BusinessException("This dependency already exists");
        }
        PhaseDependency pd = new PhaseDependency();
        pd.setPhase(phase);
        pd.setDependsOnPhase(dependsOnPhase);
        return repo.save(pd);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) {
            throw new BusinessException("Phase dependency not found: " + id);
        }
        repo.deleteById(id);
    }
}
