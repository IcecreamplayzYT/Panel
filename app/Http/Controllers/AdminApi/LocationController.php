<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Illuminate\Http\Response;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Models\Location;
use Pterodactyl\Http\Requests\Admin\LocationFormRequest;
use Pterodactyl\Services\Locations\LocationUpdateService;
use Pterodactyl\Services\Locations\LocationCreationService;
use Pterodactyl\Services\Locations\LocationDeletionService;
use Pterodactyl\Contracts\Repository\LocationRepositoryInterface;

class LocationController extends AdminApiController
{
    public function __construct(
        private LocationCreationService $creationService,
        private LocationDeletionService $deletionService,
        private LocationRepositoryInterface $repository,
        private LocationUpdateService $updateService,
    ) {
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => $this->repository->getAllWithDetails(),
        ]);
    }

    public function store(LocationFormRequest $request): JsonResponse
    {
        $location = $this->creationService->handle($request->normalize());

        return response()->json([
            'data' => $location->loadCount('nodes', 'servers'),
        ], 201);
    }

    public function show(Location $location): JsonResponse
    {
        return response()->json([
            'data' => $this->repository->getWithNodes($location->id)->loadCount('nodes', 'servers'),
        ]);
    }

    public function update(LocationFormRequest $request, Location $location): JsonResponse
    {
        $updated = $this->updateService->handle($location->id, $request->normalize());

        return response()->json([
            'data' => $updated->loadCount('nodes', 'servers'),
        ]);
    }

    public function destroy(Location $location): Response
    {
        $this->deletionService->handle($location->id);

        return response('', 204);
    }
}
