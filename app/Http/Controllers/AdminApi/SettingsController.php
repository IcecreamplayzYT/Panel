<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Contracts\Console\Kernel;
use Pterodactyl\Notifications\MailTested;
use Illuminate\Support\Facades\Notification;
use Pterodactyl\Exceptions\DisplayException;
use Illuminate\Contracts\Encryption\Encrypter;
use Pterodactyl\Providers\SettingsServiceProvider;
use Pterodactyl\Traits\Helpers\AvailableLanguages;
use Pterodactyl\Services\Helpers\SoftwareVersionService;
use Illuminate\Contracts\Config\Repository as ConfigRepository;
use Pterodactyl\Contracts\Repository\SettingsRepositoryInterface;
use Pterodactyl\Http\Requests\Admin\Settings\BaseSettingsFormRequest;
use Pterodactyl\Http\Requests\Admin\Settings\MailSettingsFormRequest;
use Pterodactyl\Http\Requests\Admin\Settings\AdvancedSettingsFormRequest;

class SettingsController extends AdminApiController
{
    use AvailableLanguages;

    public function __construct(
        private ConfigRepository $config,
        private Encrypter $encrypter,
        private Kernel $kernel,
        private SettingsRepositoryInterface $settings,
        private SoftwareVersionService $versionService,
    ) {
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'settings' => $this->generalSettingsPayload(),
            'languages' => $this->getAvailableLanguages(true),
            'version' => [
                'panel' => config('app.version'),
                'latest_panel' => $this->versionService->getPanel(),
                'is_latest' => $this->versionService->isLatestPanel(),
            ],
        ]);
    }

    public function update(BaseSettingsFormRequest $request): JsonResponse
    {
        foreach ($request->normalize() as $key => $value) {
            $this->settings->set('settings::' . $key, $value);
        }

        $this->kernel->call('queue:restart');

        return response()->json([
            'settings' => array_merge($this->generalSettingsPayload(), $request->normalize()),
        ]);
    }

    public function mail(): JsonResponse
    {
        return response()->json([
            'disabled' => $this->config->get('mail.default') !== 'smtp',
            'driver' => (string) $this->config->get('mail.default'),
            'settings' => $this->mailSettingsPayload(),
            'has_password' => !empty($this->config->get('mail.mailers.smtp.password')),
        ]);
    }

    /**
     * @throws DisplayException
     */
    public function updateMail(MailSettingsFormRequest $request): JsonResponse
    {
        if ($this->config->get('mail.default') !== 'smtp') {
            throw new DisplayException('This feature is only available if SMTP is the selected email driver for the Panel.');
        }

        $values = $request->normalize();
        if (array_get($values, 'mail:mailers:smtp:password') === '!e') {
            $values['mail:mailers:smtp:password'] = '';
        }

        foreach ($values as $key => $value) {
            if (in_array($key, SettingsServiceProvider::getEncryptedKeys()) && !empty($value)) {
                $value = $this->encrypter->encrypt($value);
            }

            $this->settings->set('settings::' . $key, $value);
        }

        $this->kernel->call('queue:restart');

        return response()->json([
            'updated' => true,
            'settings' => $this->mailSettingsPayload($values),
        ]);
    }

    public function testMail(Request $request): JsonResponse
    {
        try {
            Notification::route('mail', $request->user()->email)
                ->notify(new MailTested($request->user()));
        } catch (\Exception $exception) {
            return $this->errorResponse($exception->getMessage(), 500, 'MailTransportException');
        }

        return response()->json([
            'sent' => true,
            'recipient' => $request->user()->email,
        ]);
    }

    public function advanced(): JsonResponse
    {
        $showRecaptchaWarning = $this->config->get('recaptcha._shipped_secret_key') === $this->config->get('recaptcha.secret_key')
            || $this->config->get('recaptcha._shipped_website_key') === $this->config->get('recaptcha.website_key');

        return response()->json([
            'show_recaptcha_warning' => $showRecaptchaWarning,
            'settings' => $this->advancedSettingsPayload(),
        ]);
    }

    public function updateAdvanced(AdvancedSettingsFormRequest $request): JsonResponse
    {
        foreach ($request->normalize() as $key => $value) {
            $this->settings->set('settings::' . $key, $value);
        }

        $this->kernel->call('queue:restart');

        return response()->json([
            'settings' => array_merge($this->advancedSettingsPayload(), $request->normalize()),
        ]);
    }

    private function generalSettingsPayload(): array
    {
        return [
            'app:name' => (string) $this->config->get('app.name', 'Pterodactyl'),
            'pterodactyl:auth:2fa_required' => (int) $this->config->get('pterodactyl.auth.2fa_required', 0),
            'app:locale' => (string) $this->config->get('app.locale', 'en'),
        ];
    }

    private function mailSettingsPayload(array $overrides = []): array
    {
        $payload = [
            'mail:mailers:smtp:host' => $this->config->get('mail.mailers.smtp.host', ''),
            'mail:mailers:smtp:port' => (int) $this->config->get('mail.mailers.smtp.port', 587),
            'mail:mailers:smtp:encryption' => $this->config->get('mail.mailers.smtp.encryption'),
            'mail:mailers:smtp:username' => $this->config->get('mail.mailers.smtp.username', ''),
            'mail:from:address' => $this->config->get('mail.from.address', ''),
            'mail:from:name' => $this->config->get('mail.from.name', ''),
        ];

        foreach ($payload as $key => $val) {
            if (array_key_exists($key, $overrides)) {
                $payload[$key] = $overrides[$key];
            }
        }

        return $payload;
    }

    private function advancedSettingsPayload(): array
    {
        return [
            'recaptcha:enabled' => $this->config->get('recaptcha.enabled') ? 'true' : 'false',
            'recaptcha:secret_key' => (string) $this->config->get('recaptcha.secret_key', ''),
            'recaptcha:website_key' => (string) $this->config->get('recaptcha.website_key', ''),
            'pterodactyl:guzzle:timeout' => (int) $this->config->get('pterodactyl.guzzle.timeout', 30),
            'pterodactyl:guzzle:connect_timeout' => (int) $this->config->get('pterodactyl.guzzle.connect_timeout', 10),
            'pterodactyl:client_features:allocations:enabled' => $this->config->get('pterodactyl.client_features.allocations.enabled') ? 'true' : 'false',
            'pterodactyl:client_features:allocations:range_start' => $this->config->get('pterodactyl.client_features.allocations.range_start'),
            'pterodactyl:client_features:allocations:range_end' => $this->config->get('pterodactyl.client_features.allocations.range_end'),
        ];
    }
}
