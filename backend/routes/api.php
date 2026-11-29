<?php

use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\AdminProviderController;
use App\Http\Controllers\Admin\AdminServiceController;
use App\Http\Controllers\Admin\AdminServiceRequestController;
use App\Http\Controllers\Admin\AdminProfileController;
use App\Http\Controllers\Admin\AdminReviewController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminFaqController;
use App\Http\Controllers\Admin\AdminSupportRequestController;


use App\Http\Controllers\Provider\ProviderBookingController;
use App\Http\Controllers\ProviderController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\Customer\ServiceRequestController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CustomerProfileController;
use App\Http\Controllers\ReviewController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;


use App\Http\Controllers\Provider\ProviderServiceController;
use App\Http\Controllers\Provider\ProviderServiceRequestController;
use App\Http\Controllers\Provider\ProviderProfileController;
use App\Http\Controllers\Provider\ProviderSettingsController;
use App\Http\Controllers\Provider\ProviderFaqController;
use App\Http\Controllers\Provider\ProviderSupportController;




use App\Http\Controllers\Api\Customer\NearbyProviderController;
use App\Http\Controllers\Api\Customer\CustomerSettingsController;
use App\Http\Controllers\Api\Customer\CustomerReviewController;
use App\Http\Controllers\Api\Customer\CustomerSupportController;
use App\Http\Controllers\Api\Customer\CustomerFaqController;
use App\Http\Controllers\Auth\PasswordResetController;
/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

// Test authenticated user
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');


// Customer Authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);


// Admin Authentication
Route::post('/admin/login', [AuthController::class, 'adminLogin']);


// Provider Authentication
Route::post('/provider/register', [AuthController::class, 'registerProvider']);
Route::post('/provider/login', [AuthController::class, 'loginProvider']);

Route::get('/services', [ServiceController::class, 'index']);
Route::get('/services/{id}', [ServiceController::class, 'show']);


/*
|--------------------------------------------------------------------------
| Forgot Password Routes
|--------------------------------------------------------------------------
*/

Route::prefix('password')->group(function () {

    Route::post(
        '/forgot',
        [PasswordResetController::class, 'sendOtp']
    )->middleware('throttle:3,1');

    Route::post(
        '/verify-otp',
        [PasswordResetController::class, 'verifyOtp']
    )->middleware('throttle:10,1');

    Route::post(
        '/reset',
        [PasswordResetController::class, 'resetPassword']
    )->middleware('throttle:5,1');

});

/*
|--------------------------------------------------------------------------
| Provider Forgot Password
|--------------------------------------------------------------------------
*/

Route::prefix('provider/password')->group(function () {

    Route::post('/forgot', [
        PasswordResetController::class,
        'sendProviderOtp'
    ])->middleware('throttle:3,1');

    Route::post('/verify-otp', [
        PasswordResetController::class,
        'verifyProviderOtp'
    ])->middleware('throttle:10,1');

    Route::post('/reset', [
        PasswordResetController::class,
        'resetProviderPassword'
    ])->middleware('throttle:5,1');

});

// Admin Forgot Password Routes
Route::prefix('admin/password')->group(function () {
    Route::post('/forgot', [
        PasswordResetController::class,
        'sendAdminOtp'
    ])->middleware('throttle:3,1');

    Route::post('/verify-otp', [
        PasswordResetController::class,
        'verifyAdminOtp'
    ])->middleware('throttle:10,1');

    Route::post('/reset', [
        PasswordResetController::class,
        'resetAdminPassword'
    ])->middleware('throttle:5,1');
});

/*
|--------------------------------------------------------------------------
| Authenticated Customer Routes
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->prefix('customer')->group(function () {

    // Customer FAQs
Route::prefix('faqs')->group(function () {

    Route::get('/', [CustomerFaqController::class, 'index']);

    Route::get('/categories', [CustomerFaqController::class, 'categories']);

    Route::get('/{id}', [CustomerFaqController::class, 'show'])
        ->whereNumber('id');

});

    // Get logged-in customer profile 
 
    Route::get( '/user/profile', [CustomerProfileController::class, 'show'] );


    // Update logged-in customer profile 
    
    Route::post( '/user/profile/update', [CustomerProfileController::class, 'update'] );

    // Nearby providers
    Route::get(
        '/nearby-providers',
        [NearbyProviderController::class, 'nearbyProviders']
    );


    // Create booking
    Route::post(
        '/service-requests',
        [ServiceRequestController::class, 'store']
    );

    // Customer bookings
    Route::get(
        '/service-requests',
        [ServiceRequestController::class, 'index']
    );

    // Booking detail
    Route::get(
        '/service-requests/{id}',
        [ServiceRequestController::class, 'show']
    );

    Route::post(
        '/service-requests/{id}/approve-price',
        [ServiceRequestController::class, 'approvePrice']
    );

    Route::post(
        '/service-requests/{id}/reject-price',
        [ServiceRequestController::class, 'rejectPrice']
    );


    // Provider Live Location
    Route::get(
        '/service-requests/{id}/provider-location',
        [ServiceRequestController::class, 'providerLocation']
    );



    // Cancel booking
    Route::post(
        '/service-requests/{id}/cancel',
        [ServiceRequestController::class, 'cancel']
    );

    // Customer → Provider Review
    Route::post(
        '/service-requests/{id}/review',
        [ReviewController::class, 'customerReview']
    );
    Route::get(
        '/providers/{providerId}/review-status',
        [ReviewController::class, 'customerProviderReviewStatus']
    );

    // Get provider reviews
    Route::get(
        '/providers/{providerId}/reviews',
        [ReviewController::class, 'providerReviews']
    );

     // ==========================================
    // CUSTOMER SETTINGS
    // ==========================================

    Route::post(
        '/settings/change-password',
        [CustomerSettingsController::class, 'changePassword']
    );

      Route::get(
        '/my-reviews',
        [CustomerReviewController::class, 'index']
    );


    Route::prefix('help')->group(function () {

    Route::post('/contact', [
        CustomerSupportController::class,
        'contact'
    ]);

    Route::post('/report-problem', [
        CustomerSupportController::class,
        'reportProblem'
    ]);

    Route::get('/requests', [
        CustomerSupportController::class,
        'myRequests'
    ]);

    Route::get('/requests/{id}', [
        CustomerSupportController::class,
        'show'
    ])->whereNumber('id');

    Route::post('/requests/{id}/reply', [
        CustomerSupportController::class,
        'reply'
    ])->whereNumber('id');

    Route::post('/requests/{id}/close', [
        CustomerSupportController::class,
        'close'
    ])->whereNumber('id');


});

});




//Provider Routes
Route::middleware('auth:sanctum')->prefix('provider')->group(function () {

    // ==========================================
// PROVIDER FAQ ROUTES
// ==========================================

Route::get('/faqs/categories', [
    ProviderFaqController::class,
    'categories'
]);

Route::get('/faqs', [
    ProviderFaqController::class,
    'index'
]);

Route::get('/faqs/{id}', [
    ProviderFaqController::class,
    'show'
]);

// PROVIDER HELP & SUPPORT

Route::prefix('help')->group(function () {

    // Contact Support
    Route::post('/contact', [
        ProviderSupportController::class,
        'contact'
    ]);

    // Report a Problem
    Route::post('/report-problem', [
        ProviderSupportController::class,
        'reportProblem'
    ]);

    // My Support Requests
    Route::get('/requests', [
        ProviderSupportController::class,
        'myRequests'
    ]);

    // Single Request Details
    Route::get('/requests/{id}', [
        ProviderSupportController::class,
        'show'
    ]);

    // Reply to Request
    Route::post('/requests/{id}/reply', [
        ProviderSupportController::class,
        'reply'
    ]);

    // Close Request
    Route::put('/requests/{id}/close', [
        ProviderSupportController::class,
        'close'
    ]);

});


    /*
    |--------------------------------------------------------------------------
    | Provider Service Requests
    |--------------------------------------------------------------------------
    */

    // Get all requests
    Route::get(
        '/service-requests',
        [ProviderServiceRequestController::class, 'index']
    );
    //Get all request of accepted by provider
    Route::get(
        '/service-requests-accepted',
        [ProviderServiceRequestController::class, 'providerAcceptedindex']
    );

    // Get single request
    Route::get(
        '/service-requests/{id}',
        [ProviderServiceRequestController::class, 'show']
    );

    // Accept request
    Route::post(
        '/service-requests/{id}/accept',
        [ProviderServiceRequestController::class, 'accept']
    );


    Route::post(
        '/service-requests/{id}/reject',
        [ProviderServiceRequestController::class, 'reject']
    );


    Route::post(
        '/service-requests/{id}/expire',
        [ProviderServiceRequestController::class, 'expire']
    );


    // Provider → Customer Review
    Route::post(
        '/service-requests/{id}/review',
        [ReviewController::class, 'providerReview']
    );

    Route::get(
        '/customers/{customerId}/review-status',
        [ReviewController::class, 'providerCustomerReviewStatus']
    );

    Route::get(
        '/providers/reviews',
        [ReviewController::class, 'providerReviews']
    );

    /*
    |--------------------------------------------------------------------------
    | Update Service Request Status
    |--------------------------------------------------------------------------
    */

    Route::put(
        '/service-requests/{id}/status',
        [ProviderServiceRequestController::class, 'updateStatus']
    );

    Route::put(
        '/service-requests/{id}/price',
        [ProviderServiceRequestController::class, 'updatePrice']
    );



    /*
    |--------------------------------------------------------------------------
    | Provider Service Selection - Registration
    |--------------------------------------------------------------------------
    */

    Route::post(
        '/select-services',
        [ProviderController::class, 'selectServices']
    );


    /*
    |--------------------------------------------------------------------------
    | Provider My Services
    |--------------------------------------------------------------------------
    */

    // Get available master services
    Route::get(
        '/available-services',
        [ProviderServiceController::class, 'availableServices']
    );

    // Get provider's own services
    Route::get(
        '/services',
        [ProviderServiceController::class, 'index']
    );

    // Add provider service
    Route::post(
        '/services',
        [ProviderServiceController::class, 'store']
    );

    // Get single provider service
    Route::get(
        '/services/{id}',
        [ProviderServiceController::class, 'show']
    );

    // Provider Live Location
    Route::get(
        '/service-requests/{id}/live-location',
        [ProviderServiceRequestController::class, 'liveLocation']
    );

    // Update provider service
    Route::put(
        '/services/{id}',
        [ProviderServiceController::class, 'update']
    );

    // Delete provider service
    Route::delete(
        '/services/{id}',
        [ProviderServiceController::class, 'destroy']
    );


    /*
    |--------------------------------------------------------------------------
    | Provider Documents
    |--------------------------------------------------------------------------
    */

    Route::post(
        '/documents',
        [ProviderController::class, 'uploadDocuments']
    );

    Route::get(
        '/documents',
        [ProviderController::class, 'documents']
    );


    /*
    |--------------------------------------------------------------------------
    | Provider Profile
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/profile',
        [ProviderController::class, 'profile']
    );

    Route::post(
        '/documents/update',
        [ProviderController::class, 'updateDocument']
    );

    // New My Profile API
    Route::get('/my-profile', [
        ProviderProfileController::class,
        'show'
    ]);

    Route::put('/my-profile', [
        ProviderProfileController::class,
        'update'
    ]);

    /*
    |--------------------------------------------------------------------------
    | Provider Dashboard
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/dashboard',
        [ProviderController::class, 'dashboard']
    );

    /*
|--------------------------------------------------------------------------
| Provider Location
|--------------------------------------------------------------------------
*/

    Route::put(
        '/location',
        [ProviderController::class, 'updateLocation']
    );

    /*
    | Provider Online / Offline Status
    |--------------------------------------------------------------------------
    */
    Route::post('/update-status', [ProviderController::class, 'updateStatus']);


     // Provider Settings
    Route::post(
        '/provider/settings/change-password',
        [ProviderSettingsController::class, 'changePassword']
    );

    /*
    |--------------------------------------------------------------------------
    | Logout / User
    |--------------------------------------------------------------------------
    */

    Route::post(
        '/logout',
        [AuthController::class, 'logout']
    );

    Route::get(
        '/user',
        [AuthController::class, 'me']
    );


// PROVIDER HELP & SUPPORT





});


/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'admin'])->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Admin Users
    |--------------------------------------------------------------------------
    */

       Route::get('/admin/users/export', [
    AdminUserController::class,
    'export'
]);

    Route::get(
        '/admin/users',
        [AdminUserController::class, 'index']
    );

    Route::get(
        '/admin/users/stats',
        [AdminUserController::class, 'stats']
    );

    Route::get(
        '/admin/users/{id}',
        [AdminUserController::class, 'show']
    );

    Route::put(
        '/admin/users/{id}/status',
        [AdminUserController::class, 'updateStatus']
    );

    Route::put(
        '/admin/users/{id}/verify',
        [AdminUserController::class, 'updateVerification']
    );

    Route::delete(
        '/admin/users/{id}',
        [AdminUserController::class, 'destroy']
    );

 

    /*
    |--------------------------------------------------------------------------
    | Admin Providers
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/admin/providers',
        [AdminProviderController::class, 'index']
    );

    // Provider CSV Export
Route::get(
    '/admin/providers/export',
    [AdminProviderController::class, 'export']
);

    Route::get(
        '/admin/providers/{id}',
        [AdminProviderController::class, 'show']
    );

    Route::post(
        '/admin/providers/{id}/approve',
        [AdminProviderController::class, 'approve']
    );

    Route::post(
        '/admin/providers/{id}/reject',
        [AdminProviderController::class, 'reject']
    );

    Route::middleware(['auth:sanctum', 'admin'])->get(
        '/documents/view',
        [AdminProviderController::class, 'viewDocument']
    );


    /*
|--------------------------------------------------------------------------
| Admin Services Management
|--------------------------------------------------------------------------
*/

Route::prefix('admin/services')->group(function () {

    // Statistics
    Route::get('/stats', [
        AdminServiceController::class,
        'stats'
    ]);


    // Categories
    Route::get('/categories', [
        AdminServiceController::class,
        'categories'
    ]);

    

    // List services
    Route::get('/', [
        AdminServiceController::class,
        'index'
    ]);

        Route::get(
    '/export',
    [AdminServiceController::class, 'export']
);

    // Add service
    Route::post('/', [
        AdminServiceController::class,
        'store'
    ]);

    // Single service
    Route::get('/{id}', [
        AdminServiceController::class,
        'show'
    ])->whereNumber('id');

    // Update service
    Route::put('/{id}', [
        AdminServiceController::class,
        'update'
    ])->whereNumber('id');

    // Toggle active/inactive
    Route::patch('/{id}/toggle-status', [
        AdminServiceController::class,
        'toggleStatus'
    ])->whereNumber('id');

    // Delete service
    Route::delete('/{id}', [
        AdminServiceController::class,
        'destroy'
    ])->whereNumber('id');

});

    /*
    |--------------------------------------------------------------------------
    | Service Requests
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/admin/service-requests',
        [AdminServiceRequestController::class, 'index']
    );

    Route::get(
        '/admin/service-requests/options',
        [AdminServiceRequestController::class, 'options']
    );

    Route::get(
        '/admin/service-requests/export',
        [AdminServiceRequestController::class, 'export']
    );

    Route::get(
        '/admin/service-requests/{id}',
        [AdminServiceRequestController::class, 'show']
    );

    Route::put(
        '/admin/service-requests/{id}',
        [AdminServiceRequestController::class, 'update']
    );

    Route::post(
        '/admin/service-requests/{id}/cancel',
        [AdminServiceRequestController::class, 'cancel']
    );

     Route::get('/admin/profile', [AdminProfileController::class, 'show']);

     

    Route::put('/admin/profile', [AdminProfileController::class, 'update']);

    Route::post('/admin/profile/change-password', [ AdminProfileController::class,'changePassword']);

    Route::get('/admin/reviews', [AdminReviewController::class, 'index']);

    // Admin Reviews CSV Export
Route::get('/admin/reviews/export', [
    AdminReviewController::class,
    'export'
]);

    Route::get('/admin/dashboard',[AdminDashboardController::class, 'index'] );


/*
|--------------------------------------------------------------------------
| Admin FAQ Management
|--------------------------------------------------------------------------
*/

Route::prefix('admin/faqs')->group(function () {

    // Statistics
    Route::get('/stats', [
        AdminFaqController::class,
        'stats'
    ]);

    // FAQ Categories
    Route::get('/categories', [
        AdminFaqController::class,
        'categories'
    ]);

    // All FAQs
    Route::get('/', [
        AdminFaqController::class,
        'index'
    ]);

    // Create FAQ
    Route::post('/', [
        AdminFaqController::class,
        'store'
    ]);

    // Single FAQ
    Route::get('/{id}', [
        AdminFaqController::class,
        'show'
    ])->whereNumber('id');

    // Update FAQ
    Route::put('/{id}', [
        AdminFaqController::class,
        'update'
    ])->whereNumber('id');

    // Toggle Status
    Route::patch('/{id}/toggle-status', [
        AdminFaqController::class,
        'toggleStatus'
    ])->whereNumber('id');

    // Delete FAQ
    Route::delete('/{id}', [
        AdminFaqController::class,
        'destroy'
    ])->whereNumber('id');

});


Route::prefix('admin/support')->group(function () {

    Route::get('/stats', [
        AdminSupportRequestController::class,
        'stats'
    ]);

    Route::get('/admins', [
        AdminSupportRequestController::class,
        'admins'
    ]);

    Route::get('/requests', [
        AdminSupportRequestController::class,
        'index'
    ]);

    Route::get(
    '/requests/export',
    [AdminSupportRequestController::class, 'export']
);

    Route::get('/requests/{id}', [
        AdminSupportRequestController::class,
        'show'
    ])->whereNumber('id');

    Route::post('/requests/{id}/reply', [
        AdminSupportRequestController::class,
        'reply'
    ])->whereNumber('id');

    Route::patch('/requests/{id}/status', [
        AdminSupportRequestController::class,
        'updateStatus'
    ])->whereNumber('id');

    Route::patch('/requests/{id}/priority', [
        AdminSupportRequestController::class,
        'updatePriority'
    ])->whereNumber('id');

    Route::patch('/requests/{id}/assign', [
        AdminSupportRequestController::class,
        'assign'
    ])->whereNumber('id');

});


});