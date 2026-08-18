package com.example.chartboardbackend.controller;

import com.example.chartboardbackend.service.ExportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/export")
@Tag(name = "数据导出", description = "Excel 数据导出接口")
public class ExportController {

    @Autowired
    private ExportService exportService;

    @GetMapping("/employees")
    @Operation(summary = "导出员工信息")
    public ResponseEntity<byte[]> exportEmployees() {
        try {
            byte[] excelData = exportService.exportEmployees();
            
            String filename = "员工信息_" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + ".xlsx";
            
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + 
                            new String(filename.getBytes("UTF-8"), "ISO-8859-1") + "\"")
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(excelData);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/attendance")
    @Operation(summary = "导出考勤报表")
    public ResponseEntity<byte[]> exportAttendance(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        try {
            byte[] excelData = exportService.exportAttendance(startDate, endDate);
            
            String filename = "考勤报表_" + startDate + "_" + endDate + ".xlsx";
            
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + 
                            new String(filename.getBytes("UTF-8"), "ISO-8859-1") + "\"")
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(excelData);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/salary")
    @Operation(summary = "导出薪资报表")
    public ResponseEntity<byte[]> exportSalary(@RequestParam String salaryMonth) {
        try {
            byte[] excelData = exportService.exportSalary(salaryMonth);
            
            String filename = "薪资报表_" + salaryMonth + ".xlsx";
            
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + 
                            new String(filename.getBytes("UTF-8"), "ISO-8859-1") + "\"")
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(excelData);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
