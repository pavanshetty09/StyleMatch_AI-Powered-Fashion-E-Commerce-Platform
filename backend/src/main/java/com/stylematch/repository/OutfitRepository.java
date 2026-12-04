package com.stylematch.repository;

import com.stylematch.entity.Outfit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface OutfitRepository extends JpaRepository<Outfit, Long> {
    Optional<Outfit> findBySlug(String slug);
    List<Outfit> findByIsFeaturedTrue();
    List<Outfit> findByOccasionIgnoreCase(String occasion);
    List<Outfit> findByStyleTypeIgnoreCase(String styleType);

    @Query("SELECT o FROM Outfit o WHERE " +
           "(:occasion IS NULL OR LOWER(o.occasion) = LOWER(:occasion)) AND " +
           "(:styleType IS NULL OR LOWER(o.styleType) = LOWER(:styleType)) AND " +
           "(:maxBudget IS NULL OR o.totalPrice <= :maxBudget)")
    List<Outfit> findRecommendedOutfits(@Param("occasion") String occasion,
                                        @Param("styleType") String styleType,
                                        @Param("maxBudget") BigDecimal maxBudget,
                                        Pageable pageable);
}
