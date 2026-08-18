package com.example.chartboardbackend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "sys_operation_log")
public class OperationLog {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "username", length = 50)
    private String username;
    
    @Column(name = "operation", length = 100)
    private String operation;
    
    @Column(name = "method", length = 200)
    private String method;
    
    @Column(name = "params", columnDefinition = "TEXT")
    private String params;
    
    @Column(name = "ip", length = 50)
    private String ip;
    
    @Column(name = "location", length = 100)
    private String location;
    
    @Column(name = "status", length = 20)
    private String status;
    
    @Column(name = "error_msg", columnDefinition = "TEXT")
    private String errorMsg;
    
    @Column(name = "execution_time")
    private Long executionTime;
    
    @Column(name = "create_time")
    private LocalDateTime createTime;
    
    @PrePersist
    protected void onCreate() {
        createTime = LocalDateTime.now();
    }
}
