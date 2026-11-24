<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use Illuminate\Http\Request;

class CustomerFaqController extends Controller
{
    /**
     * Get all active FAQs for customers.
     */
    public function index(Request $request)
    {
        $query = Faq::query()
            ->where('is_active', true)
            ->whereIn('audience', ['customer', 'both']);

        // Search by question or answer
        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where(function ($q) use ($search) {
                $q->where('question', 'LIKE', "%{$search}%")
                    ->orWhere('answer', 'LIKE', "%{$search}%");
            });
        }

        // Filter by category
        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        $faqs = $query
            ->orderBy('sort_order', 'asc')
            ->orderBy('id', 'desc')
            ->paginate(10)
            ->withQueryString();

        return response()->json([
            'success' => true,
            'message' => 'Customer FAQs fetched successfully.',
            'data' => $faqs,
        ], 200);
    }

    /**
     * Get FAQ categories for customers.
     */
    public function categories()
    {
        $categories = Faq::query()
            ->where('is_active', true)
            ->whereIn('audience', ['customer', 'both'])
            ->whereNotNull('category')
            ->where('category', '!=', '')
            ->select('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category');

        return response()->json([
            'success' => true,
            'message' => 'Customer FAQ categories fetched successfully.',
            'data' => $categories,
        ], 200);
    }

    /**
     * Get a single active FAQ for customers.
     */
    public function show($id)
    {
        $faq = Faq::query()
            ->where('is_active', true)
            ->whereIn('audience', ['customer', 'both'])
            ->find($id);

        if (!$faq) {
            return response()->json([
                'success' => false,
                'message' => 'FAQ not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Customer FAQ fetched successfully.',
            'data' => $faq,
        ], 200);
    }
}
