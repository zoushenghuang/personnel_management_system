package com.example.chartboardbackend.repository;

import com.example.chartboardbackend.entity.Training;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TrainingRepository extends JpaRepository<Training, Long> {

    List<Training> findByStatus(String status);

    List<Training> findByStartDateAfter(LocalDateTime startDate);

    List<Training> findByEndDateBefore(LocalDateTime endDate);
}

