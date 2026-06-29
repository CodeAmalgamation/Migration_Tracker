package com.nadc.tracker.dto;

import com.nadc.tracker.model.Role;
import jakarta.validation.constraints.Size;

public class UpdateUserRequest {

    private Role role;
    private Boolean active;

    @Size(min = 8, message = "Password must be at least 8 characters")
    private String newPassword;

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }

    public String getNewPassword() { return newPassword; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
}
