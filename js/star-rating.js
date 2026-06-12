/**
 * ShopEase Star Rating Component
 * Task 2: Interactive Star Rating System
 * 
 * Features:
 * - Display average ratings with visual stars
 * - Interactive rating input for user submissions
 * - Hover effects and visual feedback
 * - Mobile-friendly touch interface
 * - Accessibility support
 */

class StarRating {
    constructor() {
        this.initializeStyles();
    }

    /**
     * Create a display-only star rating (for showing averages)
     * @param {number} rating - Average rating (0-5)
     * @param {number} reviewCount - Number of reviews
     * @param {string} size - Size variant ('small', 'medium', 'large')
     * @returns {string} HTML string for the rating display
     */
    createDisplayRating(rating, reviewCount = 0, size = 'medium') {
        const stars = this.generateStarsHTML(rating, false, size);
        const ratingText = reviewCount > 0 
            ? `${rating}/5 (${reviewCount} review${reviewCount !== 1 ? 's' : ''})`
            : 'No reviews yet';

        return `
            <div class="star-rating-display ${size}">
                <div class="stars-container">
                    ${stars}
                </div>
                <span class="rating-text">${ratingText}</span>
            </div>
        `;
    }

    /**
     * Create an interactive star rating input
     * @param {string} containerId - ID of container to render in
     * @param {function} onRatingChange - Callback when rating changes
     * @param {number} initialRating - Starting rating value
     * @returns {Object} Rating input controller
     */
    createInteractiveRating(containerId, onRatingChange, initialRating = 0) {
        const container = document.getElementById(containerId);
        if (!container) {
            console.error(`Container with id '${containerId}' not found`);
            return null;
        }

        const ratingId = `rating-${Date.now()}`;
        let currentRating = initialRating;
        let hoveredRating = 0;

        // Create HTML structure
        container.innerHTML = `
            <div class="star-rating-input" id="${ratingId}">
                <div class="stars-container interactive">
                    ${this.generateInteractiveStarsHTML(5)}
                </div>
                <div class="rating-feedback">
                    <span class="current-rating">${this.getRatingText(currentRating)}</span>
                    <span class="rating-value">${currentRating > 0 ? currentRating : ''}</span>
                </div>
            </div>
        `;

        const ratingContainer = document.getElementById(ratingId);
        const stars = ratingContainer.querySelectorAll('.star-input');
        const feedbackText = ratingContainer.querySelector('.current-rating');
        const ratingValue = ratingContainer.querySelector('.rating-value');

        // Add event listeners
        stars.forEach((star, index) => {
            const rating = index + 1;

            // Mouse events
            star.addEventListener('mouseenter', () => {
                hoveredRating = rating;
                this.updateStarDisplay(stars, hoveredRating);
                feedbackText.textContent = this.getRatingText(hoveredRating);
            });

            star.addEventListener('click', () => {
                currentRating = rating;
                hoveredRating = 0;
                ratingValue.textContent = currentRating;
                feedbackText.textContent = this.getRatingText(currentRating);
                
                if (onRatingChange) {
                    onRatingChange(currentRating);
                }
                
                // Add visual feedback
                this.animateRatingSelection(star);
            });

            // Touch events for mobile
            star.addEventListener('touchstart', (e) => {
                e.preventDefault();
                star.click();
            });
        });

        // Mouse leave - reset to current rating
        ratingContainer.addEventListener('mouseleave', () => {
            hoveredRating = 0;
            this.updateStarDisplay(stars, currentRating);
            feedbackText.textContent = this.getRatingText(currentRating);
        });

        // Initial display
        this.updateStarDisplay(stars, currentRating);

        // Return controller object
        return {
            getRating: () => currentRating,
            setRating: (rating) => {
                currentRating = rating;
                this.updateStarDisplay(stars, currentRating);
                ratingValue.textContent = currentRating;
                feedbackText.textContent = this.getRatingText(currentRating);
            },
            reset: () => {
                currentRating = 0;
                hoveredRating = 0;
                this.updateStarDisplay(stars, 0);
                ratingValue.textContent = '';
                feedbackText.textContent = this.getRatingText(0);
            }
        };
    }

    /**
     * Generate HTML for display stars (non-interactive)
     * @param {number} rating - Rating value
     * @param {boolean} interactive - Whether stars are interactive
     * @param {string} size - Size class
     * @returns {string} Stars HTML
     */
    generateStarsHTML(rating, interactive = false, size = 'medium') {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        let starsHTML = '';

        // Full stars
        for (let i = 0; i < fullStars; i++) {
            starsHTML += `<span class="star filled ${size}">★</span>`;
        }

        // Half star
        if (hasHalfStar) {
            starsHTML += `<span class="star half ${size}">★</span>`;
        }

        // Empty stars
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        for (let i = 0; i < emptyStars; i++) {
            starsHTML += `<span class="star empty ${size}">☆</span>`;
        }

        return starsHTML;
    }

    /**
     * Generate HTML for interactive stars
     * @param {number} count - Number of stars
     * @returns {string} Interactive stars HTML
     */
    generateInteractiveStarsHTML(count) {
        let starsHTML = '';
        for (let i = 1; i <= count; i++) {
            starsHTML += `
                <span class="star star-input" data-rating="${i}" title="${this.getRatingText(i)}">
                    ☆
                </span>
            `;
        }
        return starsHTML;
    }

    /**
     * Update star display based on current rating
     * @param {NodeList} stars - Star elements
     * @param {number} rating - Current rating
     */
    updateStarDisplay(stars, rating) {
        stars.forEach((star, index) => {
            const starRating = index + 1;
            star.classList.remove('filled', 'empty');
            
            if (starRating <= rating) {
                star.classList.add('filled');
                star.textContent = '★';
            } else {
                star.classList.add('empty');
                star.textContent = '☆';
            }
        });
    }

    /**
     * Get descriptive text for rating value
     * @param {number} rating - Rating value
     * @returns {string} Descriptive text
     */
    getRatingText(rating) {
        const ratingTexts = {
            0: 'Select a rating',
            1: 'Poor - Very disappointed',
            2: 'Fair - Below expectations',
            3: 'Good - Meets expectations',
            4: 'Very Good - Exceeds expectations',
            5: 'Excellent - Outstanding product'
        };
        return ratingTexts[rating] || 'Select a rating';
    }

    /**
     * Animate rating selection for visual feedback
     * @param {HTMLElement} starElement - Selected star element
     */
    animateRatingSelection(starElement) {
        starElement.classList.add('selected');
        setTimeout(() => {
            starElement.classList.remove('selected');
        }, 300);
    }

    /**
     * Initialize CSS styles for star rating components
     */
    initializeStyles() {
        // Check if styles already added
        if (document.getElementById('star-rating-styles')) {
            return;
        }

        const styles = `
            <style id="star-rating-styles">
            /* Star Rating Display Styles */
            .star-rating-display {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                margin: 0.5rem 0;
            }

            .star-rating-display .stars-container {
                display: flex;
                align-items: center;
            }

            .star-rating-display .rating-text {
                color: #666;
                font-size: 0.9rem;
            }

            /* Star Styles */
            .star {
                font-size: 1.2rem;
                line-height: 1;
                margin-right: 2px;
                transition: all 0.2s ease;
            }

            .star.filled {
                color: #ffa502;
            }

            .star.half {
                background: linear-gradient(90deg, #ffa502 50%, #ddd 50%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }

            .star.empty {
                color: #ddd;
            }

            /* Size Variants */
            .star.small {
                font-size: 1rem;
            }

            .star.medium {
                font-size: 1.2rem;
            }

            .star.large {
                font-size: 1.5rem;
            }

            /* Interactive Star Rating Styles */
            .star-rating-input {
                padding: 1rem;
                border-radius: 10px;
                background: #f8f9fa;
                border: 2px solid transparent;
                transition: all 0.3s ease;
            }

            .star-rating-input:hover {
                border-color: #667eea;
                background: #fff;
            }

            .star-rating-input .stars-container.interactive {
                margin-bottom: 0.5rem;
            }

            .star-input {
                font-size: 2rem;
                cursor: pointer;
                color: #ddd;
                transition: all 0.2s ease;
                margin-right: 0.25rem;
                user-select: none;
                -webkit-user-select: none;
                -moz-user-select: none;
            }

            .star-input:hover {
                color: #ffa502;
                transform: scale(1.1);
            }

            .star-input.filled {
                color: #ffa502;
            }

            .star-input.selected {
                animation: starPulse 0.3s ease;
            }

            @keyframes starPulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.3); }
                100% { transform: scale(1); }
            }

            /* Rating Feedback */
            .rating-feedback {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-top: 0.5rem;
            }

            .current-rating {
                color: #667eea;
                font-weight: 500;
                font-size: 0.9rem;
            }

            .rating-value {
                background: #667eea;
                color: white;
                padding: 0.2rem 0.5rem;
                border-radius: 12px;
                font-size: 0.8rem;
                font-weight: bold;
                min-width: 20px;
                text-align: center;
            }

            /* Mobile Optimizations */
            @media (max-width: 768px) {
                .star-input {
                    font-size: 2.5rem;
                    margin-right: 0.1rem;
                }

                .star-rating-display .stars-container {
                    margin-right: 0.25rem;
                }

                .star-rating-display .rating-text {
                    font-size: 0.8rem;
                }
            }

            /* Accessibility */
            .star-input:focus {
                outline: 2px solid #667eea;
                outline-offset: 2px;
                border-radius: 4px;
            }

            /* High contrast mode support */
            @media (prefers-contrast: high) {
                .star.filled, .star-input.filled {
                    color: #000;
                }
                .star.empty, .star-input {
                    color: #666;
                }
            }

            /* Reduced motion support */
            @media (prefers-reduced-motion: reduce) {
                .star, .star-input {
                    transition: none;
                }
                .star-input.selected {
                    animation: none;
                }
            }
            </style>
        `;

        document.head.insertAdjacentHTML('beforeend', styles);
    }

    /**
     * Update product cards to show real review ratings
     * @param {number} productId - Product ID
     * @param {HTMLElement} container - Container element
     */
    updateProductCardRating(productId, container) {
        if (!reviewsManager) {
            console.error('Reviews manager not found');
            return;
        }

        const stats = reviewsManager.getProductReviewStats(productId);
        const ratingContainer = container.querySelector('.rating');
        
        if (ratingContainer) {
            ratingContainer.innerHTML = this.createDisplayRating(
                stats.averageRating, 
                stats.totalReviews, 
                'medium'
            );
        }
    }

    /**
     * Add rating display to all product cards on page
     */
    updateAllProductRatings() {
        const productCards = document.querySelectorAll('.card[data-category]');
        
        productCards.forEach(card => {
            // Extract product ID from the Add to Cart button
            const addToCartBtn = card.querySelector('button[onclick*="addToCart"]');
            if (addToCartBtn) {
                const onclick = addToCartBtn.getAttribute('onclick');
                const productIdMatch = onclick.match(/addToCart\((\d+)\)/);
                
                if (productIdMatch) {
                    const productId = parseInt(productIdMatch[1]);
                    this.updateProductCardRating(productId, card);
                }
            }
        });
    }
}

// Create global star rating instance
const starRating = new StarRating();

// Auto-update ratings when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Wait a bit for other scripts to load
    setTimeout(() => {
        if (typeof reviewsManager !== 'undefined') {
            starRating.updateAllProductRatings();
        }
    }, 500);
});

// Export for global use
window.starRating = starRating;

console.log('Star Rating Component loaded successfully');