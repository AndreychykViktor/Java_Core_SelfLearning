package com.example.step_project_beck_spring.repository;

import com.example.step_project_beck_spring.entities.ChatThread;
import com.example.step_project_beck_spring.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatThreadRepository extends JpaRepository<ChatThread, UUID> {

    /** Завантажує треди з повним списком учасників (обидва), щоб otherParticipant не був null. */
    @Query("""
        SELECT DISTINCT t FROM ChatThread t
        JOIN FETCH t.participants
        WHERE t IN (
            SELECT t2 FROM ChatThread t2
            JOIN t2.participants p
            WHERE p = :user
        )
        """)
    List<ChatThread> findAllByParticipant(@Param("user") User user);

    @Query("""
            SELECT DISTINCT t FROM ChatThread t
            JOIN FETCH t.participants
            WHERE t IN (
                SELECT t2 FROM ChatThread t2
                JOIN t2.participants p1
                JOIN t2.participants p2
                WHERE p1 = :user1 AND p2 = :user2
            )
            """)
    Optional<ChatThread> findThreadBetween(@Param("user1") User user1, @Param("user2") User user2);
}

