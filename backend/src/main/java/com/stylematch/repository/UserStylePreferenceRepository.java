package com.stylematch.repository;

import com.stylematch.entity.UserStylePreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserStylePreferenceRepository extends JpaRepository<UserStylePreference, Long> {
    Optional<UserStylePreference> findByUserId(Long userId);
}
