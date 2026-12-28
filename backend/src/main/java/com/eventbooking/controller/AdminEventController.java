
package com.eventbooking.controller;

import com.eventbooking.model.Event;
import com.eventbooking.repository.EventRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/events")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminEventController {

    private final EventRepository eventRepository;

    public AdminEventController(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @GetMapping
    public List<Event> getAllEvents() {
        return eventRepository.findAllByOrderByEventDateAsc();
    }

    @PostMapping
    public ResponseEntity<?> addEvent(@RequestBody Event event) {

        String error = validateEvent(event);

        if (error != null) {
            return ResponseEntity.badRequest().body(error);
        }

        event.setId(null);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(eventRepository.save(event));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateEvent(
            @PathVariable Long id,
            @RequestBody Event updatedEvent) {

        String error = validateEvent(updatedEvent);

        if (error != null) {
            return ResponseEntity.badRequest().body(error);
        }

        return eventRepository.findById(id)
                .map(event -> {
                    event.setName(updatedEvent.getName());
                    event.setCategory(updatedEvent.getCategory());
                    event.setLocation(updatedEvent.getLocation());
                    event.setEventDate(updatedEvent.getEventDate());
                    event.setPrice(updatedEvent.getPrice());
                    event.setAvailable(updatedEvent.getAvailable());
                    event.setEmoji(updatedEvent.getEmoji());
                    event.setColor(updatedEvent.getColor());

                    return ResponseEntity.ok(eventRepository.save(event));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable Long id) {

        if (!eventRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        eventRepository.deleteById(id);

        return ResponseEntity.ok("Event deleted successfully");
    }

    private String validateEvent(Event event) {

        if (event.getName() == null || event.getName().isBlank()) {
            return "Event name is required";
        }

        if (event.getCategory() == null || event.getCategory().isBlank()) {
            return "Event category is required";
        }

        if (event.getLocation() == null || event.getLocation().isBlank()) {
            return "Event location is required";
        }

        if (event.getEventDate() == null) {
            return "Event date is required";
        }

        if (event.getPrice() == null || event.getPrice() < 0) {
            return "Valid event price is required";
        }

        if (event.getAvailable() == null || event.getAvailable() < 0) {
            return "Valid available ticket count is required";
        }

        return null;
    }
}
