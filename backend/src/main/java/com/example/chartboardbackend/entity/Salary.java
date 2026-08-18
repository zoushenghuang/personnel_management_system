package com.example.chartboardbackend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "hr_salary")
@Data
public class Salary {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "employee_id", nullable = false)
    private Long employeeId;
    
    @Column(name = "salary_month", nullable = false, length = 7)
    private String salaryMonth; // 格式：2024-01
    
    @Column(name = "base_salary", precision = 10, scale = 2)
    private BigDecimal baseSalary;
    
    @Column(name = "performance_salary", precision = 10, scale = 2)
    private BigDecimal performanceSalary;
    
    @Column(name = "overtime_pay", precision = 10, scale = 2)
    private BigDecimal overtimePay;
    
    @Column(name = "meal_allowance", precision = 10, scale = 2)
    private BigDecimal mealAllowance;
    
    @Column(name = "transport_allowance", precision = 10, scale = 2)
    private BigDecimal transportAllowance;
    
    @Column(name = "other_allowance", precision = 10, scale = 2)
    private BigDecimal otherAllowance;
    
    @Column(name = "social_security", precision = 10, scale = 2)
    private BigDecimal socialSecurity;
    
    @Column(name = "housing_fund", precision = 10, scale = 2)
    private BigDecimal housingFund;
    
    @Column(name = "personal_tax", precision = 10, scale = 2)
    private BigDecimal personalTax;
    
    @Column(name = "late_deduction", precision = 10, scale = 2)
    private BigDecimal lateDeduction;
    
    @Column(name = "absence_deduction", precision = 10, scale = 2)
    private BigDecimal absenceDeduction;
    
    @Column(name = "other_deduction", precision = 10, scale = 2)
    private BigDecimal otherDeduction;
    
    @Column(name = "gross_salary", precision = 10, scale = 2)
    private BigDecimal grossSalary; // 应发工资
    
    @Column(name = "net_salary", precision = 10, scale = 2)
    private BigDecimal netSalary; // 实发工资
    
    @Column(name = "attendance_days")
    private Integer attendanceDays;
    
    @Column(name = "overtime_hours")
    private Double overtimeHours;
    
    @Column(name = "status", length = 20)
    private String status; // 草稿、已确认、已发放
    
    @Column(name = "payment_date")
    private LocalDateTime paymentDate;
    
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
