package com.example.chartboardbackend.controller;

import com.example.chartboardbackend.dto.ApiResponse;
import com.example.chartboardbackend.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "数据概览", description = "Dashboard数据统计接口")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/overview")
    @Operation(summary = "获取总体概览数据")
    public ApiResponse<Map<String, Object>> getOverview() {
        return ApiResponse.success(dashboardService.getOverviewData());
    }

    @GetMapping("/employee-stats")
    @Operation(summary = "获取员工统计数据")
    public ApiResponse<Map<String, Object>> getEmployeeStats() {
        return ApiResponse.success(dashboardService.getEmployeeStats());
    }

    @GetMapping("/attendance-trend")
    @Operation(summary = "获取考勤趋势数据")
    public ApiResponse<Map<String, Object>> getAttendanceTrend(
            @RequestParam(required = false, defaultValue = "7") Integer days) {
        return ApiResponse.success(dashboardService.getAttendanceTrend(days));
    }

    @GetMapping("/salary-stats")
    @Operation(summary = "获取薪资统计数据")
    public ApiResponse<Map<String, Object>> getSalaryStats(
            @RequestParam(required = false, defaultValue = "6") Integer months) {
        return ApiResponse.success(dashboardService.getSalaryStats(months));
    }

    @GetMapping("/department-distribution")
    @Operation(summary = "获取部门人员分布")
    public ApiResponse<Map<String, Object>> getDepartmentDistribution() {
        return ApiResponse.success(dashboardService.getDepartmentDistribution());
    }
}
