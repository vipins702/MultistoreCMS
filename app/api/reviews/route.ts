import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Fetch reviews for a product
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const productId = searchParams.get("productId");

        if (!productId) {
            return NextResponse.json(
                { error: "productId is required" },
                { status: 400 }
            );
        }

        const reviews = await prisma.review.findMany({
            where: {
                productId,
                isApproved: true,
            },
            include: {
                customer: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        // Calculate average rating
        const avgRating = reviews.length > 0
            ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
            : 0;

        return NextResponse.json({
            reviews,
            summary: {
                totalReviews: reviews.length,
                averageRating: Math.round(avgRating * 10) / 10,
                ratingDistribution: {
                    5: reviews.filter(r => r.rating === 5).length,
                    4: reviews.filter(r => r.rating === 4).length,
                    3: reviews.filter(r => r.rating === 3).length,
                    2: reviews.filter(r => r.rating === 2).length,
                    1: reviews.filter(r => r.rating === 1).length,
                },
            },
        });
    } catch (error) {
        console.error("Error fetching reviews:", error);
        return NextResponse.json(
            { error: "Failed to fetch reviews" },
            { status: 500 }
        );
    }
}

// POST - Create a new review
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { productId, userId, customerId, rating, title, content } = body;
        const effectiveCustomerId = customerId || userId;

        if (!productId || !effectiveCustomerId || !rating) {
            return NextResponse.json(
                { error: "productId, customerId, and rating are required" },
                { status: 400 }
            );
        }

        if (rating < 1 || rating > 5) {
            return NextResponse.json(
                { error: "Rating must be between 1 and 5" },
                { status: 400 }
            );
        }

        // Check if user already reviewed this product
        const existingReview = await prisma.review.findFirst({
            where: {
                productId,
                customerId: effectiveCustomerId,
            },
        });

        if (existingReview) {
            return NextResponse.json(
                { error: "You have already reviewed this product" },
                { status: 400 }
            );
        }

        const review = await prisma.review.create({
            data: {
                productId,
                customerId: effectiveCustomerId,
                rating,
                title,
                content,
                isApproved: false, // Requires admin approval
            },
            include: {
                customer: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return NextResponse.json({ review }, { status: 201 });
    } catch (error) {
        console.error("Error creating review:", error);
        return NextResponse.json(
            { error: "Failed to create review" },
            { status: 500 }
        );
    }
}

// PATCH - Update review (approve/reject)
export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const { reviewId, isApproved } = body;

        if (!reviewId || isApproved === undefined) {
            return NextResponse.json(
                { error: "reviewId and isApproved are required" },
                { status: 400 }
            );
        }

        const review = await prisma.review.update({
            where: { id: reviewId },
            data: { isApproved },
            include: {
                customer: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return NextResponse.json({ review });
    } catch (error) {
        console.error("Error updating review:", error);
        return NextResponse.json(
            { error: "Failed to update review" },
            { status: 500 }
        );
    }
}

// DELETE - Delete a review
export async function DELETE(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const reviewId = searchParams.get("reviewId");

        if (!reviewId) {
            return NextResponse.json(
                { error: "reviewId is required" },
                { status: 400 }
            );
        }

        await prisma.review.delete({
            where: { id: reviewId },
        });

        return NextResponse.json({ message: "Review deleted successfully" });
    } catch (error) {
        console.error("Error deleting review:", error);
        return NextResponse.json(
            { error: "Failed to delete review" },
            { status: 500 }
        );
    }
}
