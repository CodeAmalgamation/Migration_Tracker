package com.nadc.tracker.repository;

import com.nadc.tracker.model.Role;
import com.nadc.tracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);
    List<User> findAllByOrderByUsernameAsc();
    long countByRoleAndActiveTrue(Role role);
}
