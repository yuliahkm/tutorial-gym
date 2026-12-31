<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class HeaderKeamanan
{
    public function handle(Request $request, Closure $next): Response
    {
        $r = $next($request);
        $r->headers->add(['X-Frame-Options' => 'DENY', 'X-Content-Type-Options' => 'nosniff', 'Referrer-Policy' => 'no-referrer', 'X-Robots-Tag' => 'noindex']);
        if ($request->is('api/*') && ! $request->is('api/foto/*')) {
            $r->headers->set('Cache-Control', 'no-store, private');
        }

        return $r;
    }
}
