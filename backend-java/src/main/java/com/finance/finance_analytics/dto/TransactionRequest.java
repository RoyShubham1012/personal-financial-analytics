package com.finance.finance_analytics.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
@Getter
public class TransactionRequest {
    @NotBlank(message = "Transaction name cannot be blank.")
    private String name;
    @NotBlank(message = "Category is required")
    private String category;
    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be greater than zero")
    private BigDecimal amount;
    @NotBlank(message = "Transaction type is required")
    @Pattern(
        regexp = "INCOME|EXPENSE",
        message = "Transaction type must be INCOME or EXPENSE"
    )
    private String type;
    @NotNull(message = "Transaction date is required")
    @PastOrPresent(message = "Transaction date cannot be in the future")
    private LocalDate transactionDate;
}
