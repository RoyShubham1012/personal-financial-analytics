package com.finance.finance_analytics.dto;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
@Getter
@Setter
public class UpdateTransactionRequest {
    // @NotBlank(message = "Transaction name cannot be blank")
    private String name;
    // @NotBlank(message = "Category cannot be blank")
    private String category;
    @Positive(message = "Amount must be greater than zero")
    private BigDecimal amount;
    @Pattern(
    regexp = "INCOME|EXPENSE",
    message = "Transaction type must be INCOME or EXPENSE"
    )
    private String type;
    @PastOrPresent(message = "Transaction date cannot be in the future")
    private LocalDate transactionDate;
}