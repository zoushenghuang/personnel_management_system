package com.example.chartboardbackend.repository;

import com.example.chartboardbackend.entity.OperationLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OperationLogRepository extends JpaRepository<OperationLog, Long> {
    
    // 根据用户名查询
    Page<OperationLog> findByUsername(String username, Pageable pageable);
    
    // 根据操作类型查询
    Page<OperationLog> findByOperation(String operation, Pageable pageable);
    
    // 根据状态查询
    Page<OperationLog> findByStatus(String status, Pageable pageable);
    
    // 根据时间范围查询
    Page<OperationLog> findByCreateTimeBetween(LocalDateTime startTime, LocalDateTime endTime, Pageable pageable);
    
    // 复合查询
    @Query("SELECT o FROM OperationLog o WHERE " +
           "(:username IS NULL OR o.username LIKE %:username%) AND " +
           "(:operation IS NULL OR o.operation LIKE %:operation%) AND " +
           "(:status IS NULL OR o.status = :status) AND " +
           "(:startTime IS NULL OR o.createTime >= :startTime) AND " +
           "(:endTime IS NULL OR o.createTime <= :endTime)")
    Page<OperationLog> searchLogs(@Param("username") String username,
                                   @Param("operation") String operation,
                                   @Param("status") String status,
                                   @Param("startTime") LocalDateTime startTime,
                                   @Param("endTime") LocalDateTime endTime,
                                   Pageable pageable);
}
