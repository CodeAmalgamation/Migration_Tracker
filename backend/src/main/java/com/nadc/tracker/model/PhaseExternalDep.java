package com.nadc.tracker.model;

import jakarta.persistence.*;

@Entity
@Table(name = "phase_external_deps")
public class PhaseExternalDep {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private int phase;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(nullable = false, length = 20)
    private String status = "PENDING";  // PENDING | MET

    public Long   getId()     { return id; }
    public int    getPhase()  { return phase; }
    public String getName()   { return name; }
    public String getStatus() { return status; }

    public void setId(Long id)         { this.id = id; }
    public void setPhase(int phase)    { this.phase = phase; }
    public void setName(String name)   { this.name = name; }
    public void setStatus(String s)    { this.status = s; }
}
