package tn.esprit.medicare.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.esprit.medicare.model.entity.Agent;

import java.util.Optional;

@Repository
public interface AgentRepository extends JpaRepository<Agent, Long> {
    Optional<Agent> findByEmail(String email);
    Optional<Agent> findByUserName(String userName);
    Optional<Agent> findByEmployeeId(String employeeId);
    boolean existsByEmail(String email);
    boolean existsByUserName(String userName);
}