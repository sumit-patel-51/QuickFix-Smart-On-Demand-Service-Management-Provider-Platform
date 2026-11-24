<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\PasswordResetOtp;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class PasswordResetController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | Customer endpoints
    |--------------------------------------------------------------------------
    */

    public function sendOtp(Request $request)
    {
        return $this->sendOtpForRole($request, 'customer');
    }

    public function verifyOtp(Request $request)
    {
        return $this->verifyOtpForRole($request, 'customer');
    }

    public function resetPassword(Request $request)
    {
        return $this->resetPasswordForRole($request, 'customer');
    }

    /*
    |--------------------------------------------------------------------------
    | Provider endpoints
    |--------------------------------------------------------------------------
    */

    public function sendProviderOtp(Request $request)
    {
        return $this->sendOtpForRole($request, 'provider');
    }

    public function verifyProviderOtp(Request $request)
    {
        return $this->verifyOtpForRole($request, 'provider');
    }

    public function resetProviderPassword(Request $request)
    {
        return $this->resetPasswordForRole($request, 'provider');
    }

    /*
|--------------------------------------------------------------------------
| ADMIN FORGOT PASSWORD
|--------------------------------------------------------------------------
*/

public function sendAdminOtp(Request $request)
{
    return $this->sendOtpForRole($request, 'admin');
}

public function verifyAdminOtp(Request $request)
{
    return $this->verifyOtpForRole($request, 'admin');
}

public function resetAdminPassword(Request $request)
{
    return $this->resetPasswordForRole($request, 'admin');
}

    /*
    |--------------------------------------------------------------------------
    | Generate OTP
    |--------------------------------------------------------------------------
    */

    private function sendOtpForRole(Request $request, string $role)
    {
        $validator = Validator::make($request->all(), [
            'email' => ['required', 'email', 'max:150'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Please enter a valid email address.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $email = strtolower(trim($request->email));

        $user = User::where('email', $email)
            ->where('role', $role)
            ->where('status', 'active')
            ->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'No active ' . ucfirst($role) . ' account found with this email address.',
            ], 404);
        }

        $existingOtp = PasswordResetOtp::where('email', $email)->first();

        /*
         * Resend cooldown: 60 seconds.
         * expires_at is set to 10 minutes after OTP generation.
         * Therefore, expires_at - 10 minutes gives the generation time.
         */
        if ($existingOtp && $existingOtp->expires_at) {
            $sentAt = $existingOtp->expires_at->copy()->subMinutes(10);

            $elapsed = $sentAt->diffInSeconds(now());

            if ($elapsed < 60) {
                $remaining = max(1, 60 - $elapsed);

                return response()->json([
                    'success' => false,
                    'message' => 'Please wait before requesting another OTP.',
                    'remaining_seconds' => $remaining,
                ], 429);
            }
        }

        $otp = (string) random_int(100000, 999999);

        PasswordResetOtp::updateOrCreate(
            ['email' => $email],
            [
                'otp' => Hash::make($otp),
                'expires_at' => now()->addMinutes(10),
                'verified_at' => null,
                'attempts' => 0,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Verification OTP generated successfully.',
            'data' => [
                'otp' => $otp,
                'expires_in' => 600,
            ],
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Verify OTP
    |--------------------------------------------------------------------------
    */

    private function verifyOtpForRole(Request $request, string $role)
    {
        $validator = Validator::make($request->all(), [
            'email' => ['required', 'email', 'max:150'],
            'otp' => ['required', 'digits:6'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Please enter a valid 6-digit OTP.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $email = strtolower(trim($request->email));

        $user = User::where('email', $email)
            ->where('role', $role)
            ->where('status', 'active')
            ->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Account not found or inactive.',
            ], 404);
        }

        $otpRecord = PasswordResetOtp::where('email', $email)->first();

        if (!$otpRecord) {
            return response()->json([
                'success' => false,
                'message' => 'OTP not found. Please generate a new OTP.',
            ], 404);
        }

        if ($otpRecord->expires_at->isPast()) {
            $otpRecord->delete();

            return response()->json([
                'success' => false,
                'message' => 'OTP has expired. Please generate a new OTP.',
            ], 422);
        }

        if ($otpRecord->verified_at) {
            return response()->json([
                'success' => true,
                'message' => 'OTP has already been verified.',
            ]);
        }

        if ($otpRecord->attempts >= 5) {
            $otpRecord->delete();

            return response()->json([
                'success' => false,
                'message' => 'Maximum OTP attempts reached. Please generate a new OTP.',
            ], 429);
        }

        if (!Hash::check($request->otp, $otpRecord->otp)) {
            $otpRecord->attempts = $otpRecord->attempts + 1;
            $otpRecord->save();

            $remainingAttempts = max(0, 5 - $otpRecord->attempts);

            if ($remainingAttempts === 0) {
                $otpRecord->delete();
            }

            return response()->json([
                'success' => false,
                'message' => 'Incorrect OTP. Please try again.',
                'remaining_attempts' => $remainingAttempts,
            ], 422);
        }

        $otpRecord->verified_at = now();
        $otpRecord->save();

        return response()->json([
            'success' => true,
            'message' => 'OTP verified successfully.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Reset Password
    |--------------------------------------------------------------------------
    */

    private function resetPasswordForRole(Request $request, string $role)
    {
        $validator = Validator::make($request->all(), [
            'email' => ['required', 'email', 'max:150'],
            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
                'regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/',
            ],
        ], [
            'password.min' => 'Password must be at least 8 characters.',
            'password.confirmed' => 'Password and confirm password do not match.',
            'password.regex' => 'Password must contain uppercase, lowercase, number and special character.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Please correct the password details.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $email = strtolower(trim($request->email));

        $result = DB::transaction(function () use ($email, $request, $role) {

            $otpRecord = PasswordResetOtp::where('email', $email)
                ->lockForUpdate()
                ->first();

            if (
                !$otpRecord ||
                !$otpRecord->verified_at ||
                !$otpRecord->expires_at ||
                $otpRecord->expires_at->isPast() ||
                $otpRecord->verified_at->lt(now()->subMinutes(10))
            ) {
                return 'invalid_otp';
            }

            $user = User::where('email', $email)
                ->where('role', $role)
                ->where('status', 'active')
                ->lockForUpdate()
                ->first();

            if (!$user) {
                return 'account_not_found';
            }

            // User model has password => hashed cast.
            // Assign plain password here; Laravel hashes it automatically.
            $user->password = $request->password;
            $user->remember_token = Str::random(60);
            $user->save();

            // Revoke all existing login tokens.
            $user->tokens()->delete();

            // OTP cannot be reused after successful reset.
            $otpRecord->delete();

            return 'success';
        });

        if ($result === 'invalid_otp') {
            return response()->json([
                'success' => false,
                'message' => 'OTP verification expired or invalid. Please verify again.',
            ], 422);
        }

        if ($result === 'account_not_found') {
            return response()->json([
                'success' => false,
                'message' => 'Account not found or inactive.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Password reset successfully. Please login with your new password.',
        ]);
    }
}