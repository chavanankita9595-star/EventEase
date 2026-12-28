
package com.eventbooking.controller;

import com.eventbooking.model.Booking;
import com.eventbooking.model.User;
import com.eventbooking.repository.BookingRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingRepository bookingRepository;

    public BookingController(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    // 1. Create a new booking
    @PostMapping
    public ResponseEntity<?> createBooking(
            @RequestBody Booking booking,
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        if (booking.getEventName() == null || booking.getEventName().isBlank()
                || booking.getEventLocation() == null || booking.getEventLocation().isBlank()
                || booking.getEventDate() == null
                || booking.getTicketQuantity() == null
                || booking.getTicketQuantity() <= 0
                || booking.getTicketPrice() == null
                || booking.getTicketPrice() <= 0) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid booking details"));
        }

        booking.setUser(user);

        booking.setTotalAmount(
                booking.getTicketPrice() * booking.getTicketQuantity()
        );

        booking.setStatus("CONFIRMED");

        Booking savedBooking = bookingRepository.save(booking);

        return ResponseEntity.ok(Map.of(
                "message", "Booking created successfully!",
                "bookingId", savedBooking.getId(),
                "eventName", savedBooking.getEventName(),
                "totalAmount", savedBooking.getTotalAmount(),
                "status", savedBooking.getStatus()
        ));
    }

    // 2. Get bookings of logged-in user
    @GetMapping("/my")
    public ResponseEntity<List<Booking>> getMyBookings(
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        List<Booking> bookings =
                bookingRepository.findByUserIdOrderByBookingDateDesc(
                        user.getId()
                );

        return ResponseEntity.ok(bookings);
    }

    // 3. Cancel a booking belonging to logged-in user
    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancelBooking(
            @PathVariable Long id,
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        Booking booking = bookingRepository.findById(id).orElse(null);

        if (booking == null ||
                !booking.getUser().getId().equals(user.getId())) {

            return ResponseEntity.notFound().build();
        }

        booking.setStatus("CANCELLED");
        bookingRepository.save(booking);

        return ResponseEntity.ok(
                Map.of("message", "Booking cancelled successfully!")
        );
    }
}
