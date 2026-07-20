package com.nadc.tracker.model;

import jakarta.persistence.*;

@Entity
@Table(name = "phase_dependencies",
       uniqueConstraints = @UniqueConstraint(columnNames = {"phase", "depends_on_phase"}))
public class PhaseDependency {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private int phase;

    @Column(name = "depends_on_phase", nullable = false)
    private int dependsOnPhase;

    public Long getId()              { return id; }
    public int  getPhase()           { return phase; }
    public int  getDependsOnPhase()  { return dependsOnPhase; }

    public void setId(Long id)                    { this.id = id; }
    public void setPhase(int phase)               { this.phase = phase; }
    public void setDependsOnPhase(int v)          { this.dependsOnPhase = v; }
}
