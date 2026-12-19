package com.finance.finance_analytics.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RecurringPaymentStatusRequest {

    @NotNull(message = "Active status is required.")
    private Boolean active;
}
