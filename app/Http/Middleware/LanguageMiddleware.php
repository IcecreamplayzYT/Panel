<?php

namespace Pterodactyl\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Foundation\Application;
use Pterodactyl\Traits\Helpers\AvailableLanguages;

class LanguageMiddleware
{
    use AvailableLanguages;

    /**
     * LanguageMiddleware constructor.
     */
    public function __construct(private Application $app)
    {
    }

    /**
     * Handle an incoming request and set the user's preferred language.
     */
    public function handle(Request $request, \Closure $next): mixed
    {
        $locale = $request->user()?->language
            ?? $request->cookie('nd_locale')
            ?? config('app.locale', 'en');

        $available = array_keys($this->getAvailableLanguages());
        if (!in_array($locale, $available, true)) {
            $locale = config('app.locale', 'en');
        }

        $this->app->setLocale($locale);

        return $next($request);
    }
}
