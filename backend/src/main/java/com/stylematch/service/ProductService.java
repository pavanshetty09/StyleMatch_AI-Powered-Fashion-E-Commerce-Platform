package com.stylematch.service;

import com.stylematch.entity.Product;
import com.stylematch.entity.ProductImage;
import com.stylematch.entity.ProductVariant;
import com.stylematch.exception.ResourceNotFoundException;
import com.stylematch.repository.CategoryRepository;
import com.stylematch.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public Page<Product> getProducts(
            String category,
            String brand,
            String gender,
            String occasion,
            String styleTag,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String query,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return productRepository.filterProducts(category, brand, gender, occasion, styleTag, minPrice, maxPrice, query, pageable);
    }

    @Transactional(readOnly = true)
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public Product getProductBySlug(String slug) {
        return productRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with slug: " + slug));
    }

    @Transactional(readOnly = true)
    public List<Product> getFeaturedProducts() {
        return productRepository.findByIsFeaturedTrueAndIsActiveTrue();
    }

    @Transactional(readOnly = true)
    public List<Product> getSimilarProducts(Long productId) {
        Product current = getProductById(productId);
        return productRepository.findSimilarProducts(current.getCategory().getId(), productId, PageRequest.of(0, 4));
    }

    @Transactional
    public Product createProduct(Product product) {
        if (product.getImages() != null) {
            for (ProductImage img : product.getImages()) {
                img.setProduct(product);
            }
        }
        if (product.getVariants() != null) {
            for (ProductVariant var : product.getVariants()) {
                var.setProduct(product);
            }
        }
        return productRepository.save(product);
    }

    @Transactional
    public Product updateProduct(Long id, Product updatedProduct) {
        Product product = getProductById(id);
        product.setTitle(updatedProduct.getTitle());
        product.setDescription(updatedProduct.getDescription());
        product.setPrice(updatedProduct.getPrice());
        product.setDiscountPrice(updatedProduct.getDiscountPrice());
        product.setGender(updatedProduct.getGender());
        product.setOccasion(updatedProduct.getOccasion());
        product.setStyleTag(updatedProduct.getStyleTag());
        product.setIsFeatured(updatedProduct.getIsFeatured());
        product.setIsActive(updatedProduct.getIsActive());
        if (updatedProduct.getCategory() != null) {
            product.setCategory(updatedProduct.getCategory());
        }
        if (updatedProduct.getBrand() != null) {
            product.setBrand(updatedProduct.getBrand());
        }
        return productRepository.save(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        product.setIsActive(false);
        productRepository.save(product);
    }
}
