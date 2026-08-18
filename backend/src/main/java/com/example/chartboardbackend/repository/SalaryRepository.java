package com.example.chartboardbackend.repository;

import com.example.chartboardbackend.entity.Salary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SalaryRepository extends JpaRepository<Salary, Long> {
    
    // 根据员工ID和月份查询薪资记录
    Optional<Salary> findByEmployeeIdAndSalaryMonth(Long employeeId, String salaryMonth);
    
    // 根据员工ID查询薪资记录
    List<Salary> findByEmployeeId(Long employeeId);
    
    // 根据月份查询薪资记录
    List<Salary> findBySalaryMonth(String salaryMonth);
    
    // 根据状态查询薪资记录
    List<Salary> findByStatus(String status);
    
    // 根据月份和状态查询薪资记录
    List<Salary> findBySalaryMonthAndStatus(String salaryMonth, String status);
    
    // 统计指定月份的薪资总额
    @Query("SELECT COALESCE(SUM(s.netSalary), 0) FROM Salary s WHERE s.salaryMonth = :salaryMonth")
    Double sumNetSalaryByMonth(@Param("salaryMonth") String salaryMonth);
    
    // 统计指定月份的人均薪资
    @Query("SELECT COALESCE(AVG(s.netSalary), 0) FROM Salary s WHERE s.salaryMonth = :salaryMonth")
    Double avgNetSalaryByMonth(@Param("salaryMonth") String salaryMonth);
}
