
package com.eventbooking.controller;

import com.eventbooking.model.Booking;
import com.eventbooking.model.User;
import com.eventbooking.repository.BookingRepository;
import com.eventbooking.repository.UserRepository;

import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    public AdminController(
            UserRepository userRepository,
            BookingRepository bookingRepository) {

        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
    }

    // 1. ADMIN DASHBOARD STATISTICS
    @GetMapping("/dashboard")
    public Map<String, Object> getDashboard() {

        List<User> users = userRepository.findAll();
        List<Booking> bookings = bookingRepository.findAll();

        long confirmedBookings = bookings.stream()
                .filter(b -> "CONFIRMED".equalsIgnoreCase(b.getStatus()))
                .count();

        long cancelledBookings = bookings.stream()
                .filter(b -> "CANCELLED".equalsIgnoreCase(b.getStatus()))
                .count();

        double totalRevenue = bookings.stream()
                .filter(b -> "CONFIRMED".equalsIgnoreCase(b.getStatus()))
                .mapToDouble(Booking::getTotalAmount)
                .sum();

        Map<String, Object> dashboard = new LinkedHashMap<>();

        dashboard.put("totalUsers", users.size());
        dashboard.put("totalBookings", bookings.size());
        dashboard.put("confirmedBookings", confirmedBookings);
        dashboard.put("cancelledBookings", cancelledBookings);
        dashboard.put("totalRevenue", totalRevenue);

        return dashboard;
    }

    // 2. VIEW ALL USERS
    @GetMapping("/users")
    public List<Map<String, Object>> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(user -> {

                    Map<String, Object> userData =
                            new LinkedHashMap<>();

                    userData.put("id", user.getId());
                    userData.put("name", user.getName());
                    userData.put("email", user.getEmail());
                    userData.put("role", user.getRole());
                    userData.put("createdAt", user.getCreatedAt());

                    return userData;
                })
                .toList();
    }

    // 3. VIEW ALL BOOKINGS
    @GetMapping("/bookings")
    public List<Map<String, Object>> getAllBookings() {

        return bookingRepository.findAll()
                .stream()
                .map(booking -> {

                    Map<String, Object> bookingData =
                            new LinkedHashMap<>();

                    User user = booking.getUser();

                    bookingData.put("id", booking.getId());
                    bookingData.put("eventName", booking.getEventName());
                    bookingData.put("eventLocation",
                            booking.getEventLocation());
                    bookingData.put("eventDate", booking.getEventDate());
                    bookingData.put("ticketQuantity",
                            booking.getTicketQuantity());
                    bookingData.put("ticketPrice",
                            booking.getTicketPrice());
                    bookingData.put("totalAmount",
                            booking.getTotalAmount());
                    bookingData.put("status", booking.getStatus());
                    bookingData.put("bookingDate",
                            booking.getBookingDate());

                    bookingData.put("userId", user.getId());
                    bookingData.put("userName", user.getName());
                    bookingData.put("userEmail", user.getEmail());

                    return bookingData;
                })
                .toList();
    }
}
