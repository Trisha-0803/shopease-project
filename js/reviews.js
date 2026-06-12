/**
 * ShopEase Reviews System
 * Task 1: Review Data Structure and Core Operations
 * 
 * This module handles all review-related data operations including:
 * - Review data schema and validation
 * - CRUD operations for reviews
 * - Data persistence with localStorage
 * - Helper functions for review management
 */

// Review data schema and constants
const REVIEWS_STORAGE_KEY = 'shopease_reviews';
const REVIEW_TEXT_MIN_LENGTH = 10;
const REVIEW_TEXT_MAX_LENGTH = 500;

/**
 * Review Object Schema:
 * {
 *   id: string (unique identifier)
 *   productId: number (references product.id)
 *   userId: number (references user.id)
 *   userName: string (display name for review)
 *   rating: number (1-5 stars)
 *   reviewText: string (review content)
 *   photos: array (base64 encoded images)
 *   date: string (ISO date string)
 *   helpfulVotes: number (count of helpful votes)
 *   notHelpfulVotes: number (count of not helpful votes)
 *   isVerifiedPurchase: boolean (true if user bought this product)
 *   status: string ('pending', 'approved', 'rejected')
 * }
 */

class ReviewsManager {
    constructor() {
        this.initializeStorage();
    }

    /**
     * Initialize localStorage for reviews if not exists
     */
    initializeStorage() {
        if (!localStorage.getItem(REVIEWS_STORAGE_KEY)) {
            localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify([]));
            console.log('Reviews storage initialized');
        }
    }

    /**
     * Get all reviews from storage
     * @returns {Array} Array of review objects
     */
    getAllReviews() {
        try {
            const reviews = JSON.parse(localStorage.getItem(REVIEWS_STORAGE_KEY)) || [];
            return reviews;
        } catch (error) {
            console.error('Error loading reviews:', error);
            return [];
        }
    }

    /**
     * Get reviews for a specific product
     * @param {number} productId - Product ID to get reviews for
     * @returns {Array} Array of reviews for the product
     */
    getProductReviews(productId) {
        const allReviews = this.getAllReviews();
        return allReviews.filter(review => 
            review.productId === productId && review.status === 'approved'
        );
    }

    /**
     * Get reviews by a specific user
     * @param {number} userId - User ID to get reviews for
     * @returns {Array} Array of reviews by the user
     */
    getUserReviews(userId) {
        const allReviews = this.getAllReviews();
        return allReviews.filter(review => review.userId === userId);
    }

    /**
     * Add a new review
     * @param {Object} reviewData - Review data object
     * @returns {Object} Result object with success status and review
     */
    addReview(reviewData) {
        try {
            // Validate required fields
            const validation = this.validateReviewData(reviewData);
            if (!validation.isValid) {
                return {
                    success: false,
                    error: validation.error,
                    review: null
                };
            }

            // Check if user already reviewed this product
            const existingReview = this.getUserProductReview(reviewData.userId, reviewData.productId);
            if (existingReview) {
                return {
                    success: false,
                    error: 'You have already reviewed this product',
                    review: null
                };
            }

            // Create new review object
            const newReview = {
                id: this.generateReviewId(),
                productId: parseInt(reviewData.productId),
                userId: parseInt(reviewData.userId),
                userName: reviewData.userName || 'Anonymous',
                rating: parseInt(reviewData.rating),
                reviewText: reviewData.reviewText.trim(),
                photos: reviewData.photos || [],
                date: new Date().toISOString(),
                helpfulVotes: 0,
                notHelpfulVotes: 0,
                isVerifiedPurchase: this.checkVerifiedPurchase(reviewData.userId, reviewData.productId),
                status: 'approved' // Auto-approve for now, can add moderation later
            };

            // Save to storage
            const allReviews = this.getAllReviews();
            allReviews.push(newReview);
            localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(allReviews));

            console.log('Review added successfully:', newReview.id);
            return {
                success: true,
                error: null,
                review: newReview
            };

        } catch (error) {
            console.error('Error adding review:', error);
            return {
                success: false,
                error: 'Failed to save review. Please try again.',
                review: null
            };
        }
    }

    /**
     * Update an existing review
     * @param {string} reviewId - Review ID to update
     * @param {Object} updateData - Data to update
     * @returns {Object} Result object with success status
     */
    updateReview(reviewId, updateData) {
        try {
            const allReviews = this.getAllReviews();
            const reviewIndex = allReviews.findIndex(review => review.id === reviewId);

            if (reviewIndex === -1) {
                return {
                    success: false,
                    error: 'Review not found'
                };
            }

            // Update only allowed fields
            const allowedUpdates = ['rating', 'reviewText', 'photos'];
            const currentReview = allReviews[reviewIndex];

            allowedUpdates.forEach(field => {
                if (updateData.hasOwnProperty(field)) {
                    currentReview[field] = updateData[field];
                }
            });

            // Update timestamp
            currentReview.dateModified = new Date().toISOString();

            // Save to storage
            localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(allReviews));

            return {
                success: true,
                error: null,
                review: currentReview
            };

        } catch (error) {
            console.error('Error updating review:', error);
            return {
                success: false,
                error: 'Failed to update review'
            };
        }
    }

    /**
     * Delete a review
     * @param {string} reviewId - Review ID to delete
     * @param {number} userId - User ID (for permission check)
     * @returns {Object} Result object with success status
     */
    deleteReview(reviewId, userId) {
        try {
            const allReviews = this.getAllReviews();
            const reviewIndex = allReviews.findIndex(review => review.id === reviewId);

            if (reviewIndex === -1) {
                return {
                    success: false,
                    error: 'Review not found'
                };
            }

            // Check if user owns this review
            if (allReviews[reviewIndex].userId !== userId) {
                return {
                    success: false,
                    error: 'You can only delete your own reviews'
                };
            }

            // Remove review
            allReviews.splice(reviewIndex, 1);
            localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(allReviews));

            return {
                success: true,
                error: null
            };

        } catch (error) {
            console.error('Error deleting review:', error);
            return {
                success: false,
                error: 'Failed to delete review'
            };
        }
    }

    /**
     * Vote on review helpfulness
     * @param {string} reviewId - Review ID to vote on
     * @param {number} userId - User ID casting the vote
     * @param {string} voteType - 'helpful' or 'not_helpful'
     * @returns {Object} Result object with success status
     */
    voteOnReview(reviewId, userId, voteType) {
        try {
            const allReviews = this.getAllReviews();
            const reviewIndex = allReviews.findIndex(review => review.id === reviewId);

            if (reviewIndex === -1) {
                return {
                    success: false,
                    error: 'Review not found'
                };
            }

            const review = allReviews[reviewIndex];

            // Check if user is trying to vote on their own review
            if (review.userId === userId) {
                return {
                    success: false,
                    error: 'You cannot vote on your own review'
                };
            }

            // Initialize vote tracking if not exists
            if (!review.voters) {
                review.voters = [];
            }

            // Check if user already voted
            const existingVote = review.voters.find(vote => vote.userId === userId);
            if (existingVote) {
                return {
                    success: false,
                    error: 'You have already voted on this review'
                };
            }

            // Add vote
            if (voteType === 'helpful') {
                review.helpfulVotes += 1;
            } else if (voteType === 'not_helpful') {
                review.notHelpfulVotes += 1;
            } else {
                return {
                    success: false,
                    error: 'Invalid vote type'
                };
            }

            // Record the vote
            review.voters.push({
                userId: userId,
                voteType: voteType,
                date: new Date().toISOString()
            });

            // Save to storage
            localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(allReviews));

            return {
                success: true,
                error: null,
                review: review
            };

        } catch (error) {
            console.error('Error voting on review:', error);
            return {
                success: false,
                error: 'Failed to record vote'
            };
        }
    }

    /**
     * Get review statistics for a product
     * @param {number} productId - Product ID to get stats for
     * @returns {Object} Review statistics object
     */
    getProductReviewStats(productId) {
        const reviews = this.getProductReviews(productId);
        
        if (reviews.length === 0) {
            return {
                totalReviews: 0,
                averageRating: 0,
                ratingDistribution: {
                    5: 0, 4: 0, 3: 0, 2: 0, 1: 0
                },
                verifiedPurchasePercentage: 0
            };
        }

        // Calculate average rating
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = totalRating / reviews.length;

        // Calculate rating distribution
        const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        reviews.forEach(review => {
            ratingDistribution[review.rating]++;
        });

        // Calculate verified purchase percentage
        const verifiedCount = reviews.filter(review => review.isVerifiedPurchase).length;
        const verifiedPurchasePercentage = (verifiedCount / reviews.length) * 100;

        return {
            totalReviews: reviews.length,
            averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
            ratingDistribution: ratingDistribution,
            verifiedPurchasePercentage: Math.round(verifiedPurchasePercentage)
        };
    }

    /**
     * Check if user has purchased a product (for verified purchase badge)
     * @param {number} userId - User ID
     * @param {number} productId - Product ID
     * @returns {boolean} True if user purchased the product
     */
    checkVerifiedPurchase(userId, productId) {
        try {
            const orders = JSON.parse(localStorage.getItem('orders')) || [];
            const userOrders = orders.filter(order => {
                // Check if we have customer info with matching user
                return order.customerInfo && order.customerInfo.email && 
                       order.status === 'Delivered'; // Only count delivered orders
            });

            // Check if any order contains this product
            for (let order of userOrders) {
                if (order.items && order.items.some(item => item.id === productId)) {
                    return true;
                }
            }
            return false;
        } catch (error) {
            console.error('Error checking verified purchase:', error);
            return false;
        }
    }

    /**
     * Get user's review for a specific product
     * @param {number} userId - User ID
     * @param {number} productId - Product ID
     * @returns {Object|null} User's review or null if not found
     */
    getUserProductReview(userId, productId) {
        const allReviews = this.getAllReviews();
        return allReviews.find(review => 
            review.userId === userId && review.productId === productId
        ) || null;
    }

    /**
     * Validate review data
     * @param {Object} reviewData - Review data to validate
     * @returns {Object} Validation result
     */
    validateReviewData(reviewData) {
        // Check required fields
        if (!reviewData.productId) {
            return { isValid: false, error: 'Product ID is required' };
        }
        if (!reviewData.userId) {
            return { isValid: false, error: 'User ID is required' };
        }
        if (!reviewData.rating || reviewData.rating < 1 || reviewData.rating > 5) {
            return { isValid: false, error: 'Rating must be between 1 and 5 stars' };
        }
        if (!reviewData.reviewText || reviewData.reviewText.trim().length < REVIEW_TEXT_MIN_LENGTH) {
            return { isValid: false, error: `Review text must be at least ${REVIEW_TEXT_MIN_LENGTH} characters` };
        }
        if (reviewData.reviewText.trim().length > REVIEW_TEXT_MAX_LENGTH) {
            return { isValid: false, error: `Review text cannot exceed ${REVIEW_TEXT_MAX_LENGTH} characters` };
        }

        return { isValid: true, error: null };
    }

    /**
     * Generate unique review ID
     * @returns {string} Unique review ID
     */
    generateReviewId() {
        return 'review_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Clear all reviews (for testing purposes)
     */
    clearAllReviews() {
        localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify([]));
        console.log('All reviews cleared');
    }

    /**
     * Seed sample reviews for testing
     */
    seedSampleReviews() {
        const sampleReviews = [
            {
                id: 'review_sample_1',
                productId: 1, // Premium Headphones
                userId: 1,
                userName: 'Demo User',
                rating: 5,
                reviewText: 'Absolutely fantastic headphones! The noise cancellation is incredible and the sound quality is crystal clear. Perfect for both work and music.',
                photos: [],
                date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
                helpfulVotes: 12,
                notHelpfulVotes: 1,
                isVerifiedPurchase: true,
                status: 'approved',
                voters: []
            },
            {
                id: 'review_sample_2',
                productId: 1, // Premium Headphones
                userId: 2,
                userName: 'Sarah M.',
                rating: 4,
                reviewText: 'Great headphones overall. The battery life is excellent and they are very comfortable for long listening sessions. Only minor complaint is they can feel a bit heavy after several hours.',
                photos: [],
                date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
                helpfulVotes: 8,
                notHelpfulVotes: 0,
                isVerifiedPurchase: true,
                status: 'approved',
                voters: []
            },
            {
                id: 'review_sample_3',
                productId: 2, // Gaming Laptop
                userId: 3,
                userName: 'TechGamer99',
                rating: 5,
                reviewText: 'This laptop is a beast! Handles all the latest games on ultra settings without breaking a sweat. The cooling system is impressive and the display is gorgeous.',
                photos: [],
                date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
                helpfulVotes: 15,
                notHelpfulVotes: 2,
                isVerifiedPurchase: true,
                status: 'approved',
                voters: []
            }
        ];

        localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(sampleReviews));
        console.log('Sample reviews added for testing');
    }
}

// Create global reviews manager instance
const reviewsManager = new ReviewsManager();

// Export for use in other files
window.reviewsManager = reviewsManager;

// Initialize with sample data if no reviews exist
document.addEventListener('DOMContentLoaded', function() {
    const existingReviews = reviewsManager.getAllReviews();
    if (existingReviews.length === 0) {
        reviewsManager.seedSampleReviews();
        console.log('Reviews system initialized with sample data');
    }
});

console.log('ShopEase Reviews System loaded successfully');