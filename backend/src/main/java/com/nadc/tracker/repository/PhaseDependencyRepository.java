package com.nadc.tracker.repository;

import com.nadc.tracker.model.PhaseDependency;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PhaseDependencyRepository extends JpaRepository<PhaseDependency, Long> {

    List<PhaseDependency> findAllByOrderByPhaseAscDependsOnPhaseAsc();

    boolean existsByPhaseAndDependsOnPhase(int phase, int dependsOnPhase);
}
