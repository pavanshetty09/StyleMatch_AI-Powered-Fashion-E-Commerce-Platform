package com.stylematch.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_style_preferences")
public class UserStylePreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "preferred_styles", columnDefinition = "TEXT")
    private String preferredStyles; // JSON or comma-separated: Casual, Minimalist, Formal, Streetwear, Luxury

    @Column(name = "preferred_colors", columnDefinition = "TEXT")
    private String preferredColors; // Beige, Black, White, Navy, Olive

    @Column(name = "preferred_categories", columnDefinition = "TEXT")
    private String preferredCategories;

    @Column(name = "budget_range", length = 50)
    private String budgetRange; // BUDGET, MID_RANGE, PREMIUM, LUXURY

    @Column(name = "shopping_preferences", columnDefinition = "TEXT")
    private String shoppingPreferences;

    @Column(name = "preferred_occasions", columnDefinition = "TEXT")
    private String preferredOccasions; // Workwear, Casual, Weekend, Party, Date Night

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public UserStylePreference() {}

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getPreferredStyles() { return preferredStyles; }
    public void setPreferredStyles(String preferredStyles) { this.preferredStyles = preferredStyles; }

    public String getPreferredColors() { return preferredColors; }
    public void setPreferredColors(String preferredColors) { this.preferredColors = preferredColors; }

    public String getPreferredCategories() { return preferredCategories; }
    public void setPreferredCategories(String preferredCategories) { this.preferredCategories = preferredCategories; }

    public String getBudgetRange() { return budgetRange; }
    public void setBudgetRange(String budgetRange) { this.budgetRange = budgetRange; }

    public String getShoppingPreferences() { return shoppingPreferences; }
    public void setShoppingPreferences(String shoppingPreferences) { this.shoppingPreferences = shoppingPreferences; }

    public String getPreferredOccasions() { return preferredOccasions; }
    public void setPreferredOccasions(String preferredOccasions) { this.preferredOccasions = preferredOccasions; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
