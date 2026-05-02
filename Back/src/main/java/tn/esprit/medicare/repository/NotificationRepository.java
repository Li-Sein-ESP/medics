package tn.esprit.medicare.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.esprit.medicare.model.entity.Notification;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /** Returns all unread notifications that target the given role, newest first. */
    List<Notification> findByTargetRoleAndIsReadFalseOrderByCreatedAtDesc(String targetRole);

    /** Fast count used by the polling /count endpoint. */
    long countByTargetRoleAndIsReadFalse(String targetRole);
}
