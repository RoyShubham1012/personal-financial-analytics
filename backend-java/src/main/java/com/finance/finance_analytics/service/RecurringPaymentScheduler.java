package com.finance.finance_analytics.service;

import java.time.LocalDate;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class RecurringPaymentScheduler {

    private final RecurringPaymentService recurringPaymentService;

    public RecurringPaymentScheduler(RecurringPaymentService recurringPaymentService) {
        this.recurringPaymentService = recurringPaymentService;
    }

    @Scheduled(fixedDelay = 60_000)
    public void createDueEntries() {
        recurringPaymentService.generateDueTransactions(LocalDate.now());
    }
}
