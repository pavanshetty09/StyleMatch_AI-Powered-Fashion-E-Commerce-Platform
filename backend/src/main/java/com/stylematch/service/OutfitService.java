package com.stylematch.service;

import com.stylematch.entity.Outfit;
import com.stylematch.entity.OutfitItem;
import com.stylematch.entity.Product;
import com.stylematch.exception.ResourceNotFoundException;
import com.stylematch.repository.OutfitItemRepository;
import com.stylematch.repository.OutfitRepository;
import com.stylematch.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OutfitService {

    @Autowired
    private OutfitRepository outfitRepository;

    @Autowired
    private OutfitItemRepository outfitItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Transactional(readOnly = true)
    public List<Outfit> getAllOutfits() {
        return outfitRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Outfit getOutfitById(Long id) {
        return outfitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Outfit not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public Outfit getOutfitBySlug(String slug) {
        return outfitRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Outfit not found with slug: " + slug));
    }

    @Transactional(readOnly = true)
    public List<Outfit> getFeaturedOutfits() {
        return outfitRepository.findByIsFeaturedTrue();
    }

    @Transactional
    public Outfit createCustomOutfit(String title, String occasion, String styleType, String description, List<Long> productIds) {
        Outfit outfit = new Outfit();
        outfit.setTitle(title);
        outfit.setSlug(title.toLowerCase().replaceAll("[^a-z0-9]", "-") + "-" + System.currentTimeMillis());
        outfit.setOccasion(occasion);
        outfit.setStyleType(styleType);
        outfit.setDescription(description);

        BigDecimal total = BigDecimal.ZERO;
        String previewImg = null;

        for (int i = 0; i < productIds.size(); i++) {
            Long pId = productIds.get(i);
            Product product = productRepository.findById(pId).orElse(null);
            if (product != null) {
                BigDecimal pPrice = product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getPrice();
                total = total.add(pPrice);
                if (previewImg == null) previewImg = product.getPrimaryImageUrl();

                String role = switch (i) {
                    case 0 -> "TOP";
                    case 1 -> "BOTTOM";
                    case 2 -> "SHOES";
                    case 3 -> "JACKET";
                    default -> "ACCESSORY";
                };

                OutfitItem item = new OutfitItem(outfit, product, role, i);
                outfit.getItems().add(item);
            }
        }

        outfit.setTotalPrice(total);
        outfit.setImageUrl(previewImg);
        return outfitRepository.save(outfit);
    }
}
