package com.finance.finance_analytics.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.finance.finance_analytics.entity.RecurringPayment;

import jakarta.persistence.LockModeType;

public interface RecurringPaymentRepository extends JpaRepository<RecurringPayment, UUID> {

    List<RecurringPayment> findAllByOrderByNextRunDateAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select payment from RecurringPayment payment where payment.active = true and payment.nextRunDate <= :today order by payment.nextRunDate")
    List<RecurringPayment> findDuePaymentsForUpdate(@Param("today") LocalDate today);
}
