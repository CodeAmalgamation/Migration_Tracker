package com.nadc.tracker.dto;

import com.nadc.tracker.model.Role;

public record UserResponse(Long id, String username, Role role, boolean active) {}
