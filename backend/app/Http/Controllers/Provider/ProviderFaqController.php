<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use Illuminate\Http\Request;

class ProviderFaqController extends Controller
{
    // ==========================================
    // GET PROVIDER FAQS
    // ==========================================

    public function index(Request $request)
    {
        $query = Faq::where('is_active', true)
            ->whereIn('audience', ['provider', 'both']);

        // SEARCH
        if ($request->filled('search')) {

            $search = $request->search;

            $query->where(function ($q) use ($search) {

                $q->where('question', 'LIKE', "%{$search}%")
                    ->orWhere('answer', 'LIKE', "%{$search}%");

            });
        }

        // CATEGORY FILTER
        if ($request->filled('category')) {

            $query->where(
                'category',
                $request->category
            );
        }

        // PAGINATION
        $faqs = $query
            ->orderBy('sort_order', 'asc')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return response()->json([
            'success' => true,
            'message' => 'Provider FAQs fetched successfully.',
            'data' => $faqs,
        ]);
    }

    // ==========================================
    // GET FAQ CATEGORIES
    // ==========================================

    public function categories()
    {
        $categories = Faq::where('is_active', true)
            ->whereIn('audience', ['provider', 'both'])
            ->whereNotNull('category')
            ->where('category', '!=', '')
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->values();

        return response()->json([
            'success' => true,
            'message' => 'FAQ categories fetched successfully.',
            'data' => $categories,
        ]);
    }

    // ==========================================
    // GET SINGLE FAQ
    // ==========================================

    public function show($id)
    {
        $faq = Faq::where('is_active', true)
            ->whereIn('audience', ['provider', 'both'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'FAQ fetched successfully.',
            'data' => $faq,
        ]);
    }
}
