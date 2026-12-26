package com.staynest.pg.config;

import com.staynest.pg.entity.RentPayment;
import com.staynest.pg.entity.Tenant;
import com.staynest.pg.repository.RentPaymentRepository;
import com.staynest.pg.repository.TenantRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;

/**
 * Automatic monthly invoice generation & overdue status scheduler (Asia/Kolkata).
 * - First invoice per tenant includes Monthly Rent + One-Time Security Deposit.
 * - All subsequent monthly invoices include Monthly Rent ONLY (securityDeposit = 0).
 * - Runs automatically on app startup (catch-up) and daily at 00:05 IST.
 * - Idempotent: never duplicates invoices and never overwrites PAID or VERIFICATION_PENDING.
 */
@Service
public class RentBillingScheduler {

    private static final Logger log = LoggerFactory.getLogger(RentBillingScheduler.class);
    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");
    private static final int DEFAULT_DUE_DAY = 5;
    private static final int DEFAULT_GRACE_DAYS = 2;

    private final TenantRepository tenantRepo;
    private final RentPaymentRepository paymentRepo;
    private final RealtimeEventService realtimeEvents;

    public RentBillingScheduler(
            TenantRepository tenantRepo,
            RentPaymentRepository paymentRepo,
            RealtimeEventService realtimeEvents
    ) {
        this.tenantRepo = tenantRepo;
        this.paymentRepo = paymentRepo;
        this.realtimeEvents = realtimeEvents;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void runOnStartupCatchUp() {
        try {
            runDailyBillingAndOverdue();
        } catch (Exception e) {
            log.error("Startup billing catch-up failed: {}", e.getMessage(), e);
        }
    }

    @Scheduled(cron = "0 5 0 * * *", zone = "Asia/Kolkata")
    public void scheduledDailyRun() {
        runDailyBillingAndOverdue();
    }

    @Transactional
    public void runDailyBillingAndOverdue() {
        LocalDate today = LocalDate.now(IST);
        YearMonth currentMonth = YearMonth.from(today);
        String monthStr = currentMonth.toString();

        int generated = 0;
        List<Tenant> activeTenants = tenantRepo.findByStatus("Active");
        for (Tenant t : activeTenants) {
            List<RentPayment> existing = paymentRepo.findByTenantId(t.getId());
            boolean alreadyHasCurrentMonth = existing.stream()
                    .anyMatch(p -> monthStr.equals(p.getMonth()));
            if (!alreadyHasCurrentMonth) {
                boolean isFirstInvoice = existing.isEmpty();
                int deposit = isFirstInvoice ? t.getDeposit() : 0;
                int total = t.getRent() + deposit;
                String dueDate = currentMonth.atDay(Math.min(DEFAULT_DUE_DAY, currentMonth.lengthOfMonth())).toString();

                RentPayment invoice = new RentPayment(
                        "p-" + System.currentTimeMillis() + "-" + generated,
                        t.getId(),
                        monthStr,
                        total,
                        dueDate,
                        "PENDING",
                        null,
                        null,
                        null
                );
                invoice.setMonthlyRent(t.getRent());
                invoice.setSecurityDeposit(deposit);
                invoice.setLateFee(0);
                paymentRepo.save(invoice);
                generated++;
            }
        }

        int markedOverdue = 0;
        for (RentPayment p : paymentRepo.findAll()) {
            String status = p.getStatus() == null ? "" : p.getStatus().toUpperCase();
            if ("PENDING".equals(status) && p.getDueDate() != null) {
                try {
                    LocalDate due = LocalDate.parse(p.getDueDate());
                    if (today.isAfter(due.plusDays(DEFAULT_GRACE_DAYS))) {
                        p.setStatus("OVERDUE");
                        paymentRepo.save(p);
                        markedOverdue++;
                    }
                } catch (Exception ignored) {
                    // skip unparseable legacy date
                }
            }
        }

        if (generated > 0 || markedOverdue > 0) {
            log.info("RentBillingScheduler [{}]: generated={} invoices, markedOverdue={}",
                    monthStr, generated, markedOverdue);
            realtimeEvents.broadcast("billing_updated",
                    "Generated " + generated + " invoice(s), marked " + markedOverdue + " overdue");
        }
    }
}
