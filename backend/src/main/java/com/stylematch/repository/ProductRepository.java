package com.stylematch.repository;

import com.stylematch.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlug(String slug);
    Optional<Product> findBySku(String sku);
    List<Product> findBySellerId(Long sellerId);
    Page<Product> findBySellerId(Long sellerId, Pageable pageable);
    List<Product> findByIsFeaturedTrueAndIsActiveTrue();
    List<Product> findByCategoryIdAndIsActiveTrue(Long categoryId);
    List<Product> findByBrandIdAndIsActiveTrue(Long brandId);

    @Query("SELECT p FROM Product p WHERE p.isActive = true " +
           "AND (:categorySlug IS NULL OR p.category.slug = :categorySlug) " +
           "AND (:brandSlug IS NULL OR p.brand.slug = :brandSlug) " +
           "AND (:gender IS NULL OR p.gender = :gender OR (:gender <> 'CHILDREN' AND p.gender = 'UNISEX')) " +
           "AND (:occasion IS NULL OR p.occasion = :occasion) " +
           "AND (:styleTag IS NULL OR p.styleTag = :styleTag) " +
           "AND (:minPrice IS NULL OR p.price >= :minPrice) " +
           "AND (:maxPrice IS NULL OR p.price <= :maxPrice) " +
           "AND (:query IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Product> filterProducts(
            @Param("categorySlug") String categorySlug,
            @Param("brandSlug") String brandSlug,
            @Param("gender") String gender,
            @Param("occasion") String occasion,
            @Param("styleTag") String styleTag,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("query") String query,
            Pageable pageable
    );

    @Query("SELECT p FROM Product p WHERE p.isActive = true AND p.category.id = :categoryId AND p.id != :currentProductId ORDER BY p.rating DESC")
    List<Product> findSimilarProducts(@Param("categoryId") Long categoryId, @Param("currentProductId") Long currentProductId, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.isActive = true AND p.occasion = :occasion AND p.price <= :maxBudget ORDER BY p.rating DESC")
    List<Product> findRecommendedByOccasionAndBudget(@Param("occasion") String occasion, @Param("maxBudget") BigDecimal maxBudget, Pageable pageable);
}
