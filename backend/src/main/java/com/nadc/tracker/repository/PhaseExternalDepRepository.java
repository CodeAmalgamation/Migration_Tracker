package com.nadc.tracker.repository;

import com.nadc.tracker.model.PhaseExternalDep;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PhaseExternalDepRepository extends JpaRepository<PhaseExternalDep, Long> {

    List<PhaseExternalDep> findAllByOrderByPhaseAscIdAsc();
}
