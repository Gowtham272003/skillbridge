package com.skillbridge.service;

import com.skillbridge.entity.Booking;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("EEE, dd MMM yyyy 'at' hh:mm a");

    private final ObjectProvider<JavaMailSender> senderProvider;
    private final boolean enabled;
    private final String from;
    private final String frontendUrl;

    public EmailService(ObjectProvider<JavaMailSender> senderProvider,
                        @Value("${app.mail.enabled:false}") boolean enabled,
                        @Value("${app.mail.from:}") String from,
                        @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.senderProvider = senderProvider;
        this.enabled = enabled;
        this.from = from;
        this.frontendUrl = frontendUrl;
    }

    /** Teacher's pasted Meet/Zoom link, or the default Jitsi room. */
    public static String joinUrl(Booking b) {
        return (b.getMeetingLink() != null && !b.getMeetingLink().isBlank())
                ? b.getMeetingLink()
                : "https://meet.jit.si/SkillBridge-" + b.getSessionCode();
    }

    // ---------- ready-made emails ----------

    public void bookingRequested(Booking b) {
        send(b.getTeacher().getEmail(), "New session request: " + b.getSkillName(),
                "Hi " + b.getTeacher().getName() + ",\n\n"
                + b.getLearner().getName() + " requested a " + b.getSkillName() + " session on "
                + b.getSessionDate().format(FORMAT) + ".\n\n"
                + "Open SkillBridge to accept or reject:\n" + frontendUrl + "/bookings\n\n- SkillBridge");
    }

    public void sessionAccepted(Booking b) {
        String body = sessionDetails(b, "Your session is confirmed.");
        send(b.getLearner().getEmail(), "Session confirmed: " + b.getSkillName(),
                "Hi " + b.getLearner().getName() + ",\n\n" + body);
        send(b.getTeacher().getEmail(), "Session confirmed: " + b.getSkillName(),
                "Hi " + b.getTeacher().getName() + ",\n\n" + body);
    }

    public void sessionRejected(Booking b) {
        send(b.getLearner().getEmail(), "Session request declined: " + b.getSkillName(),
                "Hi " + b.getLearner().getName() + ",\n\n" + b.getTeacher().getName()
                + " declined your " + b.getSkillName() + " request. You can pick another time:\n"
                + frontendUrl + "/bookings\n\n- SkillBridge");
    }

    public void linkUpdated(Booking b) {
        send(b.getLearner().getEmail(), "Meeting link added: " + b.getSkillName(),
                "Hi " + b.getLearner().getName() + ",\n\n"
                + sessionDetails(b, b.getTeacher().getName() + " added the meeting link."));
    }

    public void sessionReminder(Booking b) {
        String body = sessionDetails(b, "Reminder: your session is coming up.");
        send(b.getLearner().getEmail(), "Reminder: " + b.getSkillName() + " session",
                "Hi " + b.getLearner().getName() + ",\n\n" + body);
        send(b.getTeacher().getEmail(), "Reminder: " + b.getSkillName() + " session",
                "Hi " + b.getTeacher().getName() + ",\n\n" + body);
    }

    private String sessionDetails(Booking b, String headline) {
        return headline + "\n\n"
                + "Skill:    " + b.getSkillName() + "\n"
                + "When:     " + b.getSessionDate().format(FORMAT) + "\n"
                + "Teacher:  " + b.getTeacher().getName() + "\n"
                + "Learner:  " + b.getLearner().getName() + "\n"
                + "Session:  " + b.getSessionCode() + "\n\n"
                + "JOIN THE MEETING:\n" + joinUrl(b) + "\n\n"
                + "Details: " + frontendUrl + "/bookings\n\n- SkillBridge";
    }

    // ---------- sending (runs in the background) ----------

    @Async
    public void send(String to, String subject, String text) {
        if (!enabled || to == null || to.isBlank()) return;
        JavaMailSender sender = senderProvider.getIfAvailable();
        if (sender == null) {
            log.warn("Mail is not configured (spring.mail.host missing)");
            return;
        }
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(text, false);
            sender.send(message);
            log.info("Email sent to {}", to);
        } catch (Exception e) {
            // a mail failure must never break the booking itself
            log.warn("Could not send email to {}: {}", to, e.getMessage());
        }
    }
}