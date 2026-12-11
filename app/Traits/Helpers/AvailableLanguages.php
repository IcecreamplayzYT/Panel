<?php

namespace Pterodactyl\Traits\Helpers;

use Matriphe\ISO639\ISO639;
use Illuminate\Filesystem\Filesystem;

trait AvailableLanguages
{
    private ?ISO639 $iso639 = null;

    private ?Filesystem $filesystem = null;

    /**
     * Authoritative native + English labels and RTL flags for supported locales.
     *
     * @var array<string, array{native: string, english: string, rtl: bool}>
     */
    private const LANGUAGE_CATALOG = [
        'en' => ['native' => 'English', 'english' => 'English', 'rtl' => false],
        'es' => ['native' => 'Español', 'english' => 'Spanish', 'rtl' => false],
        'fr' => ['native' => 'Français', 'english' => 'French', 'rtl' => false],
        'de' => ['native' => 'Deutsch', 'english' => 'German', 'rtl' => false],
        'pt' => ['native' => 'Português', 'english' => 'Portuguese', 'rtl' => false],
        'it' => ['native' => 'Italiano', 'english' => 'Italian', 'rtl' => false],
        'nl' => ['native' => 'Nederlands', 'english' => 'Dutch', 'rtl' => false],
        'pl' => ['native' => 'Polski', 'english' => 'Polish', 'rtl' => false],
        'ru' => ['native' => 'Русский', 'english' => 'Russian', 'rtl' => false],
        'tr' => ['native' => 'Türkçe', 'english' => 'Turkish', 'rtl' => false],
        'id' => ['native' => 'Bahasa Indonesia', 'english' => 'Indonesian', 'rtl' => false],
        'zh' => ['native' => '中文', 'english' => 'Chinese', 'rtl' => false],
        'hi' => ['native' => 'हिन्दी', 'english' => 'Hindi', 'rtl' => false],
        'ar' => ['native' => 'العربية', 'english' => 'Arabic', 'rtl' => true],
        'bn' => ['native' => 'বাংলা', 'english' => 'Bengali', 'rtl' => false],
        'ur' => ['native' => 'اردو', 'english' => 'Urdu', 'rtl' => true],
        'ja' => ['native' => '日本語', 'english' => 'Japanese', 'rtl' => false],
        'ko' => ['native' => '한국어', 'english' => 'Korean', 'rtl' => false],
        'vi' => ['native' => 'Tiếng Việt', 'english' => 'Vietnamese', 'rtl' => false],
        'fa' => ['native' => 'فارسی', 'english' => 'Persian', 'rtl' => true],
        'he' => ['native' => 'עברית', 'english' => 'Hebrew', 'rtl' => true],
    ];

    public const RTL_LOCALES = ['ar', 'ur', 'fa', 'he'];

    public static function isRtlLocale(?string $locale): bool
    {
        return in_array($locale, self::RTL_LOCALES, true);
    }

    /**
     * Return all the available languages on the Panel based on those
     * that are present in the language folder.
     *
     * @return array<string, string>
     */
    public function getAvailableLanguages(bool $localize = false): array
    {
        $dirs = collect($this->getFilesystemInstance()->directories(resource_path('lang')))
            ->map(fn ($path) => basename($path))
            ->values();

        // Keep English first, followed by catalog order, then any extras alphabetically.
        $order = array_keys(self::LANGUAGE_CATALOG);
        $sorted = $dirs->sortBy(function (string $code) use ($order) {
            $idx = array_search($code, $order, true);

            return $idx === false ? 'z_' . $code : str_pad((string) $idx, 4, '0', STR_PAD_LEFT);
        });

        return $sorted->mapWithKeys(function (string $code) use ($localize) {
            if (isset(self::LANGUAGE_CATALOG[$code])) {
                $entry = self::LANGUAGE_CATALOG[$code];

                return [$code => $localize ? $entry['native'] : $entry['english']];
            }

            $value = $localize ? $this->getIsoInstance()->nativeByCode1($code) : $this->getIsoInstance()->languageByCode1($code);

            return [$code => title_case($value ?: $code)];
        })->toArray();
    }

    /**
     * Return structured language options with native name and RTL flag for the SPA.
     *
     * @return array<int, array{code: string, name: string, rtl: bool}>
     */
    public function getAvailableLanguageOptions(): array
    {
        $languages = $this->getAvailableLanguages(true);
        $options = [];

        foreach ($languages as $code => $name) {
            $options[] = [
                'code' => $code,
                'name' => $name,
                'rtl' => self::isRtlLocale($code),
            ];
        }

        return $options;
    }

    /**
     * Return an instance of the filesystem for getting a folder listing.
     */
    private function getFilesystemInstance(): Filesystem
    {
        return $this->filesystem = $this->filesystem ?: app()->make(Filesystem::class);
    }

    /**
     * Return an instance of the ISO639 class for generating names.
     */
    private function getIsoInstance(): ISO639
    {
        return $this->iso639 = $this->iso639 ?: app()->make(ISO639::class);
    }
}
