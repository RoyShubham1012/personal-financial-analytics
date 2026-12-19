package com.finance.finance_analytics.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;

@Getter
public class RecurringPaymentRequest {

    @NotBlank(message = "Payment name cannot be blank.")
    private String name;

    @NotBlank(message = "Category is required.")
    private String category;

    @NotNull(message = "Amount is required.")
    @Positive(message = "Amount must be greater than zero.")
    private BigDecimal amount;

    @NotNull(message = "First debit date is required.")
    @FutureOrPresent(message = "First debit date cannot be in the past.")
    private LocalDate firstDebitDate;

    @NotNull(message = "Monthly debit day is required.")
    @Min(value = 1, message = "Monthly debit day must be between 1 and 31.")
    @Max(value = 31, message = "Monthly debit day must be between 1 and 31.")
    private Integer dayOfMonth;
}
