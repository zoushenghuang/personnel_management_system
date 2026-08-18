package com.example.chartboardbackend.controller;

import com.example.chartboardbackend.dto.ApiResponse;
import com.example.chartboardbackend.entity.OperationLog;
import com.example.chartboardbackend.service.OperationLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
@Tag(name = "操作日志", description = "系统操作日志管理接口")
public class OperationLogController {
    
    private final OperationLogService operationLogService;
    
    @GetMapping
    @Operation(summary = "分页查询操作日志")
    public ResponseEntity<ApiResponse<Page<OperationLog>>> getLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<OperationLog> logs = operationLogService.getLogs(page, size);
        return ResponseEntity.ok(ApiResponse.success(logs));
    }
    
    @GetMapping("/search")
    @Operation(summary = "搜索操作日志")
    public ResponseEntity<ApiResponse<Page<OperationLog>>> searchLogs(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String operation,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<OperationLog> logs = operationLogService.searchLogs(username, operation, status, startTime, endTime, page, size);
        return ResponseEntity.ok(ApiResponse.success(logs));
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "获取日志详情")
    public ResponseEntity<ApiResponse<OperationLog>> getLogById(@PathVariable Long id) {
        OperationLog log = operationLogService.getLogById(id);
        return ResponseEntity.ok(ApiResponse.success(log));
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "删除日志")
    public ResponseEntity<ApiResponse<Void>> deleteLog(@PathVariable Long id) {
        operationLogService.deleteLog(id);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
    }
    
    @DeleteMapping("/batch")
    @Operation(summary = "批量删除日志")
    public ResponseEntity<ApiResponse<Void>> deleteLogs(@RequestBody Long[] ids) {
        operationLogService.deleteLogs(ids);
        return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
    }
    
    @DeleteMapping("/clear")
    @Operation(summary = "清空所有日志")
    public ResponseEntity<ApiResponse<Void>> clearLogs() {
        operationLogService.clearLogs();
        return ResponseEntity.ok(ApiResponse.success("清空成功", null));
    }
}
