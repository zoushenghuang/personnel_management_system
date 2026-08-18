package com.example.chartboardbackend.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "hr_employee_training")
public class EmployeeTraining {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    @Column(name = "training_id", nullable = false)
    private Long trainingId;

    @Column(length = 20)
    private String status; // REGISTERED, ATTENDED, ABSENT, COMPLETED

    @Column(precision = 5, scale = 2)
    private BigDecimal score;

    @Column(length = 20)
    private String result; // PASS, FAIL

    @Column(columnDefinition = "TEXT")
    private String feedback;

    @Column(length = 500)
    private String remark;

    @Column(name = "create_time", updatable = false)
    private LocalDateTime createTime;

    @Column(name = "update_time")
    private LocalDateTime updateTime;

    @PrePersist
    protected void onCreate() {
        createTime = LocalDateTime.now();
        updateTime = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updateTime = LocalDateTime.now();
    }
}

