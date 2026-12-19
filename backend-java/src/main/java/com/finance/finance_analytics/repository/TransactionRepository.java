package com.finance.finance_analytics.repository;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.finance.finance_analytics.entity.Transaction;
public interface 
TransactionRepository extends JpaRepository<Transaction, UUID>{
}