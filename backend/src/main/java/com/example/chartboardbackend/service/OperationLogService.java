package com.example.chartboardbackend.service;

import com.example.chartboardbackend.entity.OperationLog;
import com.example.chartboardbackend.repository.OperationLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class OperationLogService {
    
    private final OperationLogRepository operationLogRepository;
    
    /**
     * 分页查询操作日志
     */
    public Page<OperationLog> getLogs(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createTime"));
        return operationLogRepository.findAll(pageable);
    }
    
    /**
     * 根据条件搜索日志
     */
    public Page<OperationLog> searchLogs(String username, String operation, String status,
                                         LocalDateTime startTime, LocalDateTime endTime,
                                         int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createTime"));
        return operationLogRepository.searchLogs(username, operation, status, startTime, endTime, pageable);
    }
    
    /**
     * 根据ID获取日志详情
     */
    public OperationLog getLogById(Long id) {
        return operationLogRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("日志不存在，ID: " + id));
    }
    
    /**
     * 删除日志
     */
    public void deleteLog(Long id) {
        operationLogRepository.deleteById(id);
    }
    
    /**
     * 批量删除日志
     */
    public void deleteLogs(Long[] ids) {
        for (Long id : ids) {
            operationLogRepository.deleteById(id);
        }
    }
    
    /**
     * 清空日志
     */
    public void clearLogs() {
        operationLogRepository.deleteAll();
    }
}
