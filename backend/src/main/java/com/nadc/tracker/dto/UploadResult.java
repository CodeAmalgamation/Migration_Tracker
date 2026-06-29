package com.nadc.tracker.dto;

import java.util.List;

public record UploadResult(int created, int updated, List<String> warnings) {}
