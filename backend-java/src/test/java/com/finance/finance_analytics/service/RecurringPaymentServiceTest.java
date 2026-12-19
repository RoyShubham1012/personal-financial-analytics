package com.finance.finance_analytics.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import com.finance.finance_analytics.entity.RecurringPayment;
import com.finance.finance_analytics.entity.Transaction;
import com.finance.finance_analytics.repository.RecurringPaymentRepository;
import com.finance.finance_analytics.repository.TransactionRepository;

class RecurringPaymentServiceTest {

    @Test
    void generatesMissedOccurrencesWithoutDriftingTheMonthlyDebitDay() {
        RecurringPaymentRepository recurringRepository = org.mockito.Mockito.mock(RecurringPaymentRepository.class);
        TransactionRepository transactionRepository = org.mockito.Mockito.mock(TransactionRepository.class);
        RecurringPaymentService service = new RecurringPaymentService(recurringRepository, transactionRepository);

        RecurringPayment payment = new RecurringPayment();
        payment.setId(UUID.randomUUID());
        payment.setName("Rent");
        payment.setCategory("Housing");
        payment.setAmount(new BigDecimal("1000.00"));
        payment.setDayOfMonth(31);
        payment.setNextRunDate(LocalDate.of(2026, 1, 31));
        payment.setActive(true);
        when(recurringRepository.findDuePaymentsForUpdate(LocalDate.of(2026, 3, 31)))
                .thenReturn(List.of(payment));

        int createdCount = service.generateDueTransactions(LocalDate.of(2026, 3, 31));

        ArgumentCaptor<Transaction> transactions = ArgumentCaptor.forClass(Transaction.class);
        verify(transactionRepository, times(3)).save(transactions.capture());
        assertEquals(3, createdCount);
        assertEquals(
                List.of(LocalDate.of(2026, 1, 31), LocalDate.of(2026, 2, 28), LocalDate.of(2026, 3, 31)),
                transactions.getAllValues().stream().map(Transaction::getScheduledFor).toList());
        assertEquals(LocalDate.of(2026, 4, 30), payment.getNextRunDate());
    }
}
