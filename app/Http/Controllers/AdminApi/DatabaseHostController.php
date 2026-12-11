<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Models\DatabaseHost;
use Pterodactyl\Services\Databases\Hosts\HostUpdateService;
use Pterodactyl\Http\Requests\Admin\DatabaseHostFormRequest;
use Pterodactyl\Services\Databases\Hosts\HostCreationService;
use Pterodactyl\Services\Databases\Hosts\HostDeletionService;
use Pterodactyl\Contracts\Repository\DatabaseRepositoryInterface;
use Pterodactyl\Contracts\Repository\LocationRepositoryInterface;
use Pterodactyl\Contracts\Repository\DatabaseHostRepositoryInterface;

class DatabaseHostController extends AdminApiController
{
    public function __construct(
        private DatabaseHostRepositoryInterface $repository,
        private DatabaseRepositoryInterface $databaseRepository,
        private HostCreationService $creationService,
        private HostDeletionService $deletionService,
        private HostUpdateService $updateService,
        private LocationRepositoryInterface $locationRepository,
    ) {
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => $this->repository->getWithViewDetails(),
            'locations' => $this->locationRepository->getAllWithNodes(),
        ]);
    }

    public function store(DatabaseHostFormRequest $request): JsonResponse
    {
        try {
            $host = $this->creationService->handle($request->normalize());
        } catch (\Exception $exception) {
            if ($exception instanceof \PDOException || $exception->getPrevious() instanceof \PDOException) {
                return $this->errorResponse(
                    sprintf('There was an error while trying to connect to the host or while executing a query: "%s"', $exception->getMessage()),
                    422,
                    'DatabaseConnectionException'
                );
            }

            throw $exception;
        }

        return response()->json([
            'data' => $host->loadCount('databases')->load('node'),
        ], 201);
    }

    public function show(Request $request, DatabaseHost $host): JsonResponse
    {
        $databases = $this->databaseRepository->getDatabasesForHost($host->id, $this->perPage($request));

        return response()->json([
            'data' => $host->loadCount('databases')->load('node'),
            'databases' => [
                'data' => $databases->items(),
                'meta' => [
                    'pagination' => [
                        'total' => $databases->total(),
                        'count' => count($databases->items()),
                        'per_page' => $databases->perPage(),
                        'current_page' => $databases->currentPage(),
                        'total_pages' => $databases->lastPage(),
                    ],
                ],
            ],
            'locations' => $this->locationRepository->getAllWithNodes(),
        ]);
    }

    public function update(DatabaseHostFormRequest $request, DatabaseHost $host): JsonResponse
    {
        try {
            $updated = $this->updateService->handle($host->id, $request->normalize());
        } catch (\Exception $exception) {
            if ($exception instanceof \PDOException || $exception->getPrevious() instanceof \PDOException) {
                return $this->errorResponse(
                    sprintf('There was an error while trying to connect to the host or while executing a query: "%s"', $exception->getMessage()),
                    422,
                    'DatabaseConnectionException'
                );
            }

            throw $exception;
        }

        return response()->json([
            'data' => $updated->loadCount('databases')->load('node'),
        ]);
    }

    public function destroy(DatabaseHost $host): Response
    {
        $this->deletionService->handle($host->id);

        return response('', 204);
    }
}
