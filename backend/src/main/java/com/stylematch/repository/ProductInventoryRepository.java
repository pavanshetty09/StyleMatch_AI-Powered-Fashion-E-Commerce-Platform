package com.stylematch.repository;

import com.stylematch.entity.ProductInventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductInventoryRepository extends JpaRepository<ProductInventory, Long> {
    Optional<ProductInventory> findByProductId(Long productId);
    Optional<ProductInventory> findByVariantId(Long variantId);
    List<ProductInventory> findByCurrentStockLessThanEqual(Integer threshold);
}
