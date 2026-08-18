package com.example.chartboardbackend.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class SalaryDTO {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeNo;
    private String departmentName;
    private String salaryMonth;
    private BigDecimal baseSalary;
    private BigDecimal performanceSalary;
    private BigDecimal overtimePay;
    private BigDecimal mealAllowance;
    private BigDecimal transportAllowance;
    private BigDecimal otherAllowance;
    private BigDecimal socialSecurity;
    private BigDecimal housingFund;
    private BigDecimal personalTax;
    private BigDecimal lateDeduction;
    private BigDecimal absenceDeduction;
    private BigDecimal otherDeduction;
    private BigDecimal grossSalary;
    private BigDecimal netSalary;
    private Integer attendanceDays;
    private Double overtimeHours;
    private String status;
    private LocalDateTime paymentDate;
    private String remark;
}
