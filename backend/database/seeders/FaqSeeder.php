<?php

namespace Database\Seeders;

use App\Models\Faq;
use Illuminate\Database\Seeder;

class FaqSeeder extends Seeder
{
    public function run(): void
    {
        $faqs = [

            // ==========================================
            // CUSTOMER FAQS - BOOKING & SERVICES
            // ==========================================

            [
                'category' => 'Booking & Services',
                'audience' => 'customer',
                'question' => 'How can I book a service?',
                'answer' => 'Select the service you need, explore available providers, choose a suitable provider and submit your service request. You can track your booking from your account.',
            ],
            [
                'category' => 'Booking & Services',
                'audience' => 'customer',
                'question' => 'How can I find service providers near me?',
                'answer' => 'Use the Nearby Providers feature to explore service providers based on your location. Make sure your location details are correct to get relevant results.',
            ],
            [
                'category' => 'Booking & Services',
                'audience' => 'customer',
                'question' => 'Can I choose a specific service provider?',
                'answer' => 'Yes. You can explore available providers and select a suitable provider based on their profile, services and available information.',
            ],
            [
                'category' => 'Booking & Services',
                'audience' => 'customer',
                'question' => 'How can I check my booking status?',
                'answer' => 'Open the My Bookings or Service Requests section in your account to view the current status and details of your booking.',
            ],

            // ==========================================
            // CUSTOMER FAQS - BOOKING & CANCELLATION
            // ==========================================

            [
                'category' => 'Booking & Cancellation',
                'audience' => 'customer',
                'question' => 'Can I cancel a service request?',
                'answer' => 'You can cancel a booking using the cancellation option available in your booking details, subject to the current booking status.',
            ],
            [
                'category' => 'Booking & Cancellation',
                'audience' => 'customer',
                'question' => 'What happens if a provider rejects my request?',
                'answer' => 'Your booking status will be updated accordingly. You can explore other available providers and submit another service request.',
            ],
            [
                'category' => 'Booking & Cancellation',
                'audience' => 'customer',
                'question' => 'Can I approve or reject the provider quotation?',
                'answer' => 'Yes. When a provider submits a price quotation, you can review the amount and use the available Approve Price or Reject Price option.',
            ],
            [
                'category' => 'Booking & Cancellation',
                'audience' => 'customer',
                'question' => 'What if the provider does not respond to my request?',
                'answer' => 'Check your booking status for updates. If you need assistance, contact the QuickFix support team through Help & Support.',
            ],

            // ==========================================
            // CUSTOMER FAQS - PAYMENTS & PRICING
            // ==========================================

            [
                'category' => 'Payments & Pricing',
                'audience' => 'customer',
                'question' => 'How much will a service cost?',
                'answer' => 'The service cost may depend on the selected service, provider quotation and work requirements. Review the quoted price before approving it.',
            ],
            [
                'category' => 'Payments & Pricing',
                'audience' => 'customer',
                'question' => 'Can the provider change the quoted price?',
                'answer' => 'A provider may update a quotation where the platform allows it. Always review the latest amount displayed in your booking before approving it.',
            ],
            [
                'category' => 'Payments & Pricing',
                'audience' => 'customer',
                'question' => 'Where can I check my service price?',
                'answer' => 'Open your booking details to review the price information and quotation shared by the provider.',
            ],
            [
                'category' => 'Payments & Pricing',
                'audience' => 'customer',
                'question' => 'Do I need to approve the quoted price?',
                'answer' => 'If a provider submits a quotation, review it carefully and approve or reject it using the available booking options.',
            ],

            // ==========================================
            // CUSTOMER FAQS - ACCOUNT & PROFILE
            // ==========================================

            [
                'category' => 'Account & Profile',
                'audience' => 'customer',
                'question' => 'How can I update my profile?',
                'answer' => 'Open your Profile section, update the available information and save your changes.',
            ],
            [
                'category' => 'Account & Profile',
                'audience' => 'customer',
                'question' => 'How can I change my password?',
                'answer' => 'Open Settings and use the Change Password option. Follow the instructions to securely update your password.',
            ],
            [
                'category' => 'Account & Profile',
                'audience' => 'customer',
                'question' => 'What should I do if I forget my password?',
                'answer' => 'Use the Forgot Password option on the login page. Verify your identity using the OTP process and create a new password.',
            ],
            [
                'category' => 'Account & Profile',
                'audience' => 'customer',
                'question' => 'Why is my location important?',
                'answer' => 'Your location helps QuickFix identify nearby service providers and improve service discovery.',
            ],

            // ==========================================
            // CUSTOMER FAQS - REVIEWS & SUPPORT
            // ==========================================

            [
                'category' => 'Reviews & Support',
                'audience' => 'customer',
                'question' => 'How can I review a provider?',
                'answer' => 'After completing an eligible service request, open its details and use the review option to submit your rating and feedback.',
            ],
            [
                'category' => 'Reviews & Support',
                'audience' => 'customer',
                'question' => 'Can I view reviews submitted by other customers?',
                'answer' => 'Yes. You can explore available customer reviews from the provider review section.',
            ],
            [
                'category' => 'Reviews & Support',
                'audience' => 'customer',
                'question' => 'How can I contact customer support?',
                'answer' => 'Open Help & Support and select Contact Support to submit your query to the QuickFix support team.',
            ],
            [
                'category' => 'Reviews & Support',
                'audience' => 'customer',
                'question' => 'How can I report a problem?',
                'answer' => 'Open Help & Support, choose Report a Problem, describe the issue and submit your report. You can track your support request from your account.',
            ],

            // ==========================================
            // PROVIDER FAQS - ACCOUNT & REGISTRATION
            // ==========================================

            [
                'category' => 'Account & Registration',
                'audience' => 'provider',
                'question' => 'How can I register as a service provider?',
                'answer' => 'Open the provider registration page, enter the required information and complete the registration process.',
            ],
            [
                'category' => 'Account & Registration',
                'audience' => 'provider',
                'question' => 'Why do I need to upload verification documents?',
                'answer' => 'Verification documents help QuickFix review your identity and provider information before approving your account.',
            ],
            [
                'category' => 'Account & Registration',
                'audience' => 'provider',
                'question' => 'How can I check my account verification status?',
                'answer' => 'Open your provider dashboard or profile section to check your current account verification status.',
            ],
            [
                'category' => 'Account & Registration',
                'audience' => 'provider',
                'question' => 'Why is my provider account not approved?',
                'answer' => 'Your account may still be under review or additional information may be required. Check your account status and contact support if you need assistance.',
            ],

            // ==========================================
            // PROVIDER FAQS - SERVICES & AVAILABILITY
            // ==========================================

            [
                'category' => 'Services & Availability',
                'audience' => 'provider',
                'question' => 'How can I add a service to my profile?',
                'answer' => 'Open My Services, select an available service and enter the required details to add it to your provider profile.',
            ],
            [
                'category' => 'Services & Availability',
                'audience' => 'provider',
                'question' => 'Can I update my listed services?',
                'answer' => 'Yes. Open My Services, select the service you want to update and save your changes.',
            ],
            [
                'category' => 'Services & Availability',
                'audience' => 'provider',
                'question' => 'Can I remove a service from my profile?',
                'answer' => 'You can use the available delete option in My Services to remove a listed service from your profile.',
            ],
            [
                'category' => 'Services & Availability',
                'audience' => 'provider',
                'question' => 'How can I appear in nearby provider searches?',
                'answer' => 'Keep your provider location and profile information updated. Your visibility may also depend on account approval, service availability and location.',
            ],

            // ==========================================
            // PROVIDER FAQS - SERVICE REQUESTS & BOOKINGS
            // ==========================================

            [
                'category' => 'Service Requests & Bookings',
                'audience' => 'provider',
                'question' => 'Where can I view customer service requests?',
                'answer' => 'Open the Service Requests section in your provider dashboard to view incoming customer requests.',
            ],
            [
                'category' => 'Service Requests & Bookings',
                'audience' => 'provider',
                'question' => 'How can I accept a customer request?',
                'answer' => 'Open the request details, review the customer requirements and use the Accept option if you can provide the requested service.',
            ],
            [
                'category' => 'Service Requests & Bookings',
                'audience' => 'provider',
                'question' => 'Can I reject a service request?',
                'answer' => 'Yes. If you cannot complete the requested work, use the Reject option available in the request details.',
            ],
            [
                'category' => 'Service Requests & Bookings',
                'audience' => 'provider',
                'question' => 'How can I update the booking status?',
                'answer' => 'Open the accepted service request and use the available status update option to update its progress.',
            ],
            [
                'category' => 'Service Requests & Bookings',
                'audience' => 'provider',
                'question' => 'How can I submit a service quotation?',
                'answer' => 'Open the accepted request, enter the service price using the price update option and submit the quotation to the customer.',
            ],
            [
                'category' => 'Service Requests & Bookings',
                'audience' => 'provider',
                'question' => 'Can I see customer details after accepting a request?',
                'answer' => 'Open the service request details to view the customer information made available for that booking.',
            ],

            // ==========================================
            // PROVIDER FAQS - PROFILE & ACCOUNT SETTINGS
            // ==========================================

            [
                'category' => 'Profile & Account Settings',
                'audience' => 'provider',
                'question' => 'How can I update my provider profile?',
                'answer' => 'Open My Profile, update the available information and save your changes.',
            ],
            [
                'category' => 'Profile & Account Settings',
                'audience' => 'provider',
                'question' => 'How can I change my provider password?',
                'answer' => 'Open Settings and use the Change Password option to securely update your password.',
            ],
            [
                'category' => 'Profile & Account Settings',
                'audience' => 'provider',
                'question' => 'How can I change my working location?',
                'answer' => 'Open your provider location settings and update your location using the available option.',
            ],
            [
                'category' => 'Profile & Account Settings',
                'audience' => 'provider',
                'question' => 'How can I change my online or offline status?',
                'answer' => 'Use the availability status option in your provider dashboard to update your online or offline status.',
            ],

            // ==========================================
            // PROVIDER FAQS - REVIEWS & SUPPORT
            // ==========================================

            [
                'category' => 'Reviews & Support',
                'audience' => 'provider',
                'question' => 'Can I review a customer after completing a service?',
                'answer' => 'Yes. Open an eligible service request and use the review option to submit your feedback about the customer.',
            ],
            [
                'category' => 'Reviews & Support',
                'audience' => 'provider',
                'question' => 'How can I contact the QuickFix support team?',
                'answer' => 'Open Help & Support and select Contact Support. You can also use Report a Problem to report technical or account-related issues.',
            ],

            // ==========================================
            // COMMON FAQS - BOTH AUDIENCES
            // ==========================================

            [
                'category' => 'General Support',
                'audience' => 'both',
                'question' => 'How can I contact QuickFix support?',
                'answer' => 'Open the Help & Support section in your account and select Contact Support. Describe your query and submit the form. Our support team will review your request.',
            ],
            [
                'category' => 'General Support',
                'audience' => 'both',
                'question' => 'What should I do if I face a technical issue?',
                'answer' => 'Try refreshing the page and checking your internet connection. If the issue continues, use Report a Problem in Help & Support and provide details about the issue.',
            ],
            [
                'category' => 'General Support',
                'audience' => 'both',
                'question' => 'How can I report inappropriate activity?',
                'answer' => 'Contact the QuickFix support team through Help & Support and provide the relevant details. Our team can review the report.',
            ],
            [
                'category' => 'General Support',
                'audience' => 'both',
                'question' => 'Is my account information secure?',
                'answer' => 'QuickFix uses account authentication and access controls to protect platform information. Keep your password private and never share your OTP with anyone.',
            ],
        ];

        foreach ($faqs as $index => $faq) {

            Faq::updateOrCreate(
                [
                    'question' => $faq['question'],
                    'audience' => $faq['audience'],
                ],
                [
                    'category' => $faq['category'],
                    'answer' => $faq['answer'],
                    'is_active' => true,
                    'sort_order' => $index + 1,
                    'created_by' => null,
                ]
            );
        }

        $this->command->info('QuickFix FAQs seeded successfully!');
        $this->command->info('Total FAQs: ' . count($faqs));
    }
}
