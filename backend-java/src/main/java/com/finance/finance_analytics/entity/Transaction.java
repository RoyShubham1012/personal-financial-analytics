
package com.finance.finance_analytics.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(
    name = "transactions",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_transaction_recurring_occurrence",
        columnNames = { "recurring_payment_id", "scheduled_for" }
    )
)
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    private String name;

    private String category;

    private BigDecimal amount;

    private String type;

    private LocalDate transactionDate;

    @Column(name = "recurring_payment_id")
    private UUID recurringPaymentId;

    @Column(name = "scheduled_for")
    private LocalDate scheduledFor;

    public Transaction() {
    }

    // Getters and setters
    public LocalDate getTransactionDate() {
        return transactionDate;
    }

    public void setTransactionDate(LocalDate transactionDate) {
        this.transactionDate = transactionDate;
    }
}
