<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // Di hosting, HTTPS sering ditangani proxy sehingga permintaan tampak seperti http.
        if (str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }

        Gate::define('staf', fn (User $u) => $u->staf());
        Gate::define('admin', fn (User $u) => $u->admin());

        // Satu gym biasanya memakai satu alamat internet, jadi batasnya tidak terlalu ketat.
        RateLimiter::for('akun-baru', fn (Request $r) => Limit::perHour(30)->by($r->ip()));
    }
}
