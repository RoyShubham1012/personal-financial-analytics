package com.finance.finance_analytics.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.finance.finance_analytics.dto.RecurringPaymentRequest;
import com.finance.finance_analytics.entity.RecurringPayment;
import com.finance.finance_analytics.entity.Transaction;
import com.finance.finance_analytics.exception.TransactionErrorHandler;
import com.finance.finance_analytics.repository.RecurringPaymentRepository;
import com.finance.finance_analytics.repository.TransactionRepository;

import jakarta.transaction.Transactional;

@Service
public class RecurringPaymentService {

    private final RecurringPaymentRepository recurringPaymentRepository;
    private final TransactionRepository transactionRepository;

    public RecurringPaymentService(
            RecurringPaymentRepository recurringPaymentRepository,
            TransactionRepository transactionRepository) {
        this.recurringPaymentRepository = recurringPaymentRepository;
        this.transactionRepository = transactionRepository;
    }

    public RecurringPayment create(RecurringPaymentRequest request) {
        RecurringPayment payment = new RecurringPayment();
        payment.setName(request.getName());
        payment.setCategory(request.getCategory());
        payment.setAmount(request.getAmount());
        payment.setNextRunDate(request.getFirstDebitDate());
        payment.setDayOfMonth(request.getDayOfMonth());
        return recurringPaymentRepository.save(payment);
    }

    public List<RecurringPayment> getAll() {
        return recurringPaymentRepository.findAllByOrderByNextRunDateAsc();
    }

    @Transactional
    public RecurringPayment setActive(UUID id, boolean active) {
        RecurringPayment payment = recurringPaymentRepository.findById(id)
                .orElseThrow(() -> new TransactionErrorHandler("Recurring payment not found: " + id));
        payment.setActive(active);
        return recurringPaymentRepository.save(payment);
    }

    @Transactional
    public void delete(UUID id) {
        RecurringPayment payment = recurringPaymentRepository.findById(id)
                .orElseThrow(() -> new TransactionErrorHandler("Recurring payment not found: " + id));
        recurringPaymentRepository.delete(payment);
    }

    @Transactional
    public int generateDueTransactions(LocalDate today) {
        int createdCount = 0;
        for (RecurringPayment payment : recurringPaymentRepository.findDuePaymentsForUpdate(today)) {
            LocalDate scheduledDate = payment.getNextRunDate();
            while (!scheduledDate.isAfter(today)) {
                Transaction transaction = new Transaction();
                transaction.setName(payment.getName());
                transaction.setCategory(payment.getCategory());
                transaction.setAmount(payment.getAmount());
                transaction.setType("EXPENSE");
                transaction.setTransactionDate(scheduledDate);
                transaction.setRecurringPaymentId(payment.getId());
                transaction.setScheduledFor(scheduledDate);
                transactionRepository.save(transaction);

                scheduledDate = nextOccurrence(scheduledDate, payment.getDayOfMonth());
                payment.setNextRunDate(scheduledDate);
                createdCount++;
            }
        }
        return createdCount;
    }

    static LocalDate nextOccurrence(LocalDate currentOccurrence, int dayOfMonth) {
        YearMonth nextMonth = YearMonth.from(currentOccurrence).plusMonths(1);
        return nextMonth.atDay(Math.min(dayOfMonth, nextMonth.lengthOfMonth()));
    }
}
