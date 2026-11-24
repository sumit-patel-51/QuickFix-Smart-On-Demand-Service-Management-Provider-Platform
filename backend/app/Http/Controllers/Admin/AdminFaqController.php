<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminFaqController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | FAQ Statistics
    |--------------------------------------------------------------------------
    */

    public function stats()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'total' => Faq::count(),
                'active' => Faq::where('is_active', true)->count(),
                'inactive' => Faq::where('is_active', false)->count(),
                'customer' => Faq::whereIn('audience', ['customer', 'both'])->count(),
                'provider' => Faq::whereIn('audience', ['provider', 'both'])->count(),
            ],
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Get All FAQs
    |--------------------------------------------------------------------------
    */

    public function index(Request $request)
    {
        $query = Faq::with('creator:id,name')
            ->select('*');

        // Search
        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where(function ($q) use ($search) {
                $q->where('question', 'LIKE', "%{$search}%")
                    ->orWhere('answer', 'LIKE', "%{$search}%")
                    ->orWhere('category', 'LIKE', "%{$search}%");
            });
        }

        // Category Filter
        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        // Audience Filter
        if ($request->filled('audience') &&
            $request->audience !== 'all') {

            $query->where('audience', $request->audience);
        }

        // Status Filter
        if ($request->filled('status') &&
            $request->status !== 'all') {

            $query->where(
                'is_active',
                $request->status === 'active'
            );
        }

        // Sorting
        $sort = $request->input('sort', 'desc');

        if (!in_array($sort, ['asc', 'desc'])) {
            $sort = 'desc';
        }

        $perPage = min(
            max((int) $request->input('per_page', 10), 1),
            50
        );

        $faqs = $query
            ->orderBy('sort_order', 'asc')
            ->orderBy('id', $sort)
            ->paginate($perPage)
            ->withQueryString();

        return response()->json([
            'success' => true,
            'message' => 'FAQs fetched successfully.',
            'data' => $faqs,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Get FAQ Categories
    |--------------------------------------------------------------------------
    */

    public function categories()
    {
        $categories = Faq::whereNotNull('category')
            ->where('category', '!=', '')
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->values();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Create FAQ
    |--------------------------------------------------------------------------
    */

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category' => 'required|string|max:100',
            'question' => 'required|string|max:255',
            'answer' => 'required|string|min:5',
            'audience' => [
                'required',
                Rule::in(['customer', 'provider', 'both']),
            ],
            'is_active' => 'sometimes|boolean',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $faq = Faq::create([
            'category' => trim($validated['category']),
            'question' => trim($validated['question']),
            'answer' => $validated['answer'],
            'audience' => $validated['audience'],
            'is_active' => $validated['is_active'] ?? true,
            'sort_order' => $validated['sort_order'] ?? 0,
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'FAQ created successfully.',
            'data' => $faq->load('creator:id,name'),
        ], 201);
    }

    /*
    |--------------------------------------------------------------------------
    | Get Single FAQ
    |--------------------------------------------------------------------------
    */

    public function show($id)
    {
        $faq = Faq::with('creator:id,name')->find($id);

        if (!$faq) {
            return response()->json([
                'success' => false,
                'message' => 'FAQ not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $faq,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Update FAQ
    |--------------------------------------------------------------------------
    */

    public function update(Request $request, $id)
    {
        $faq = Faq::find($id);

        if (!$faq) {
            return response()->json([
                'success' => false,
                'message' => 'FAQ not found.',
            ], 404);
        }

        $validated = $request->validate([
            'category' => 'required|string|max:100',
            'question' => 'required|string|max:255',
            'answer' => 'required|string|min:5',
            'audience' => [
                'required',
                Rule::in(['customer', 'provider', 'both']),
            ],
            'is_active' => 'required|boolean',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $faq->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'FAQ updated successfully.',
            'data' => $faq->fresh()->load('creator:id,name'),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Toggle FAQ Status
    |--------------------------------------------------------------------------
    */

    public function toggleStatus($id)
    {
        $faq = Faq::find($id);

        if (!$faq) {
            return response()->json([
                'success' => false,
                'message' => 'FAQ not found.',
            ], 404);
        }

        $faq->update([
            'is_active' => !$faq->is_active,
        ]);

        return response()->json([
            'success' => true,
            'message' => $faq->is_active
                ? 'FAQ activated successfully.'
                : 'FAQ deactivated successfully.',
            'data' => $faq,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Delete FAQ
    |--------------------------------------------------------------------------
    */

    public function destroy($id)
    {
        $faq = Faq::find($id);

        if (!$faq) {
            return response()->json([
                'success' => false,
                'message' => 'FAQ not found.',
            ], 404);
        }

        $faq->delete();

        return response()->json([
            'success' => true,
            'message' => 'FAQ deleted successfully.',
        ]);
    }
}
