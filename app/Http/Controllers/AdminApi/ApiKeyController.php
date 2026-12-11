<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Illuminate\Http\Response;
use Pterodactyl\Models\ApiKey;
use Illuminate\Http\JsonResponse;
use Illuminate\Contracts\Encryption\Encrypter;
use Pterodactyl\Services\Acl\Api\AdminAcl;
use Pterodactyl\Services\Api\KeyCreationService;
use Pterodactyl\Http\Requests\Admin\Api\StoreApplicationApiKeyRequest;

class ApiKeyController extends AdminApiController
{
    public function __construct(
        private Encrypter $encrypter,
        private KeyCreationService $keyCreationService,
    ) {
    }

    public function index(): JsonResponse
    {
        $resources = AdminAcl::getResourceList();
        sort($resources);

        $keys = ApiKey::query()
            ->where('key_type', ApiKey::TYPE_APPLICATION)
            ->with('user:id,username,email')
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'data' => $keys,
            'resources' => $resources,
            'permissions' => [
                'n' => AdminAcl::NONE,
                'r' => AdminAcl::READ,
                'rw' => AdminAcl::READ | AdminAcl::WRITE,
            ],
        ]);
    }

    public function store(StoreApplicationApiKeyRequest $request): JsonResponse
    {
        $key = $this->keyCreationService
            ->setKeyType(ApiKey::TYPE_APPLICATION)
            ->handle([
                'memo' => $request->input('memo'),
                'user_id' => $request->user()->id,
            ], $request->getKeyPermissions());

        $secretToken = $key->identifier . $this->encrypter->decrypt($key->token);

        return response()->json([
            'data' => $key->load('user:id,username,email'),
            'secret_token' => $secretToken,
        ], 201);
    }

    public function destroy(string $identifier): Response
    {
        ApiKey::query()
            ->where('key_type', ApiKey::TYPE_APPLICATION)
            ->where('identifier', $identifier)
            ->delete();

        return response('', 204);
    }
}
