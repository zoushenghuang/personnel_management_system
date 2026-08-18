package com.example.chartboardbackend.repository;

import com.example.chartboardbackend.entity.EmployeeTraining;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeTrainingRepository extends JpaRepository<EmployeeTraining, Long> {

    List<EmployeeTraining> findByTrainingId(Long trainingId);

    List<EmployeeTraining> findByEmployeeId(Long employeeId);

    Optional<EmployeeTraining> findByEmployeeIdAndTrainingId(Long employeeId, Long trainingId);
}

