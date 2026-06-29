package com.nadc.tracker.controller;

import com.nadc.tracker.dto.CreateUserRequest;
import com.nadc.tracker.dto.UpdateUserRequest;
import com.nadc.tracker.dto.UserResponse;
import com.nadc.tracker.exception.BusinessException;
import com.nadc.tracker.model.Role;
import com.nadc.tracker.model.User;
import com.nadc.tracker.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserAdminController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserAdminController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public List<UserResponse> list() {
        return userRepository.findAllByOrderByUsernameAsc().stream()
            .map(this::toResponse)
            .toList();
    }

    @PostMapping
    public ResponseEntity<UserResponse> create(@Valid @RequestBody CreateUserRequest req) {
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new BusinessException("Username '" + req.getUsername() + "' is already taken");
        }
        User user = new User();
        user.setUsername(req.getUsername().trim());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setRole(req.getRole());
        user.setActive(true);
        return ResponseEntity.status(201).body(toResponse(userRepository.save(user)));
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest req) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new BusinessException("User not found: " + id));

        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        boolean isSelf = user.getUsername().equals(currentUsername);

        if (req.getRole() != null && !req.getRole().equals(user.getRole())) {
            if (isSelf) throw new BusinessException("You cannot change your own role");
            if (user.getRole() == Role.ADMIN && userRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {
                throw new BusinessException("Cannot downgrade the last active admin");
            }
            user.setRole(req.getRole());
        }

        if (req.getActive() != null && !req.getActive().equals(user.isActive())) {
            if (isSelf) throw new BusinessException("You cannot deactivate your own account");
            if (!req.getActive() && user.getRole() == Role.ADMIN
                    && userRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {
                throw new BusinessException("Cannot deactivate the last active admin");
            }
            user.setActive(req.getActive());
        }

        if (req.getNewPassword() != null && !req.getNewPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        }

        return toResponse(userRepository.save(user));
    }

    private UserResponse toResponse(User u) {
        return new UserResponse(u.getId(), u.getUsername(), u.getRole(), u.isActive());
    }
}
