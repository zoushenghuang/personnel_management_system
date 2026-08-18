package com.example.chartboardbackend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "hr_attendance")
@Data
public class Attendance {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "employee_id", nullable = false)
    private Long employeeId;
    
    @Column(name = "attendance_date", nullable = false)
    private LocalDate attendanceDate;
    
    @Column(name = "check_in_time")
    private LocalTime checkInTime;
    
    @Column(name = "check_out_time")
    private LocalTime checkOutTime;
    
    @Column(name = "check_in_location")
    private String checkInLocation;
    
    @Column(name = "check_out_location")
    private String checkOutLocation;
    
    @Column(name = "work_hours")
    private Double workHours;
    
    @Column(name = "overtime_hours")
    private Double overtimeHours;
    
    @Column(name = "status", length = 20)
    private String status; // 正常、迟到、早退、旷工、请假、出差
    
    @Column(name = "is_late")
    private Boolean isLate = false;
    
    @Column(name = "is_early_leave")
    private Boolean isEarlyLeave = false;
    
    @Column(name = "late_minutes")
    private Integer lateMinutes = 0;
    
    @Column(name = "early_leave_minutes")
    private Integer earlyLeaveMinutes = 0;
    
    @Column(name = "remark", length = 500)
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
