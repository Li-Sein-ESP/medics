package tn.esprit.medicare.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import tn.esprit.medicare.model.entity.User;
import tn.esprit.medicare.security.UserPrincipal;

import java.util.Optional;

@Configuration
public class AuditConfig {

    @Bean
    public AuditorAware<User> auditorAware() {
        return () -> {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal().equals("anonymousUser")) {
                return Optional.empty();
            }

            Object principal = authentication.getPrincipal();
            if (principal instanceof UserPrincipal) {
                User user = new User();
                user.setId(((UserPrincipal) principal).getId());
                return Optional.of(user);
            }
            return Optional.empty();
        };
    }
}
