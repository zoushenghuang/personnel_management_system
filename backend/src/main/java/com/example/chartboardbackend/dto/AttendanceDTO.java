package com.example.chartboardbackend.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class AttendanceDTO {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeNo;
    private String departmentName;
    private LocalDate attendanceDate;
    private LocalTime checkInTime;
    private LocalTime checkOutTime;
    private String checkInLocation;
    private String checkOutLocation;
    private Double workHours;
    private Double overtimeHours;
    private String status;
    private Boolean isLate;
    private Boolean isEarlyLeave;
    private Integer lateMinutes;
    private Integer earlyLeaveMinutes;
    private String remark;
}
