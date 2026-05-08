package com.internship.phishingsimulator.config;

import com.internship.phishingsimulator.entity.User;
import com.internship.phishingsimulator.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    @Profile("!test")   // never runs during tests — H2 starts clean
    CommandLineRunner seedUsers(UserRepository repo) {
        return args -> {
            if (repo.count() > 0) return;

            // Spread across ~14 months so daily / monthly / yearly charts
            // all show meaningful data out of the box.
            List<User> users = List.of(
                user("Alice Johnson",   "alice.johnson@example.com",   13),
                user("Bob Martinez",    "bob.martinez@example.com",    12),
                user("Carol White",     "carol.white@example.com",     11),
                user("David Lee",       "david.lee@example.com",       10),
                user("Eva Patel",       "eva.patel@example.com",        9),
                user("Frank Nguyen",    "frank.nguyen@example.com",     8),
                user("Grace Kim",       "grace.kim@example.com",        7),
                user("Henry Brown",     "henry.brown@example.com",      6),
                user("Isla Davis",      "isla.davis@example.com",       5),
                user("Jack Wilson",     "jack.wilson@example.com",      3),
                user("Karen Moore",     "karen.moore@example.com",      2),
                user("Liam Taylor",     "liam.taylor@example.com",      1),
                user("Mia Anderson",    "mia.anderson@example.com",     0),
                user("Noah Thomas",     "noah.thomas@example.com",      0),
                user("Olivia Jackson",  "olivia.jackson@example.com",   0)
            );

            repo.saveAll(users);
            log.info("Seeded {} demo users", users.size());
        };
    }

    private User user(String name, String email, int monthsAgo) {
        User u = new User();
        u.setName(name);
        u.setEmail(email);
        u.setDeleted(false);
        u.setCreatedAt(LocalDateTime.now().minusMonths(monthsAgo)
                .withDayOfMonth(1 + (name.length() % 20)));  // vary the day
        return u;
    }
}
