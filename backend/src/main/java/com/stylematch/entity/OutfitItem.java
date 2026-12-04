package com.stylematch.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "outfit_items")
public class OutfitItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "outfit_id", nullable = false)
    private Outfit outfit;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "role_in_outfit", nullable = false, length = 50)
    private String roleInOutfit; // TOP, BOTTOM, SHOES, JACKET, ACCESSORY

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    public OutfitItem() {}

    public OutfitItem(Outfit outfit, Product product, String roleInOutfit, Integer displayOrder) {
        this.outfit = outfit;
        this.product = product;
        this.roleInOutfit = roleInOutfit;
        this.displayOrder = displayOrder;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Outfit getOutfit() { return outfit; }
    public void setOutfit(Outfit outfit) { this.outfit = outfit; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public String getRoleInOutfit() { return roleInOutfit; }
    public void setRoleInOutfit(String roleInOutfit) { this.roleInOutfit = roleInOutfit; }

    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
}
