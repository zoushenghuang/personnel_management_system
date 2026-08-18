package com.example.chartboardbackend.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TrainingDTO {
    private Long id;
    private String title;
    private String content;
    private String trainer;
    private String location;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Integer maxParticipants;
    private String status;
    private String remark;

    // 统计信息
    private Long registeredCount;
    private Long completedCount;
}

