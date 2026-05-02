package tn.esprit.medicare.security;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.medicare.model.entity.Agent;
import tn.esprit.medicare.model.entity.Doctor;
import tn.esprit.medicare.model.entity.Patient;
import tn.esprit.medicare.model.enums.UserState;
import tn.esprit.medicare.model.enums.UserType;
import tn.esprit.medicare.repository.AgentRepository;
import tn.esprit.medicare.repository.DoctorRepository;
import tn.esprit.medicare.repository.PatientRepository;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AgentRepository agentRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return patientRepository.findByEmail(username)
                .map(user -> buildUserPrincipal(user, UserType.PATIENT))
                .orElseGet(() -> doctorRepository.findByEmail(username)
                        .map(user -> buildUserPrincipal(user, UserType.DOCTOR))
                        .orElseGet(() -> agentRepository.findByEmail(username)
                                .map(user -> buildUserPrincipal(user, UserType.AGENT))
                                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username))
                        )
                );
    }

    private UserPrincipal buildUserPrincipal(Object user, UserType userType) {
        Long id;
        String email;
        String username;
        String password;
        String firstName;
        String lastName;
        UserState state;

        if (user instanceof Patient p) {
            id = p.getId();
            email = p.getEmail();
            username = p.getUserName() != null ? p.getUserName() : p.getEmail();
            password = p.getPassword();
            firstName = p.getFirstName();
            lastName = p.getLastName();
            state = p.getState();
        } else if (user instanceof Doctor d) {
            id = d.getId();
            email = d.getEmail();
            username = d.getUserName() != null ? d.getUserName() : d.getEmail();
            password = d.getPassword();
            firstName = d.getFirstName();
            lastName = d.getLastName();
            state = d.getState();
        } else if (user instanceof Agent a) {
            id = a.getId();
            email = a.getEmail();
            username = a.getUserName() != null ? a.getUserName() : a.getEmail();
            password = a.getPassword();
            firstName = a.getFirstName();
            lastName = a.getLastName();
            state = a.getState();
        } else {
            throw new IllegalArgumentException("Unknown user type");
        }

        return UserPrincipal.builder()
                .id(id)
                .email(email)
                .username(username)
                .password(password)
                .userType(userType.name())
                .firstName(firstName)
                .lastName(lastName)
                .enabled(state == UserState.ENABLED)
                .build();
    }
}