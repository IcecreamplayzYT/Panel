<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Illuminate\Http\Request;
use Pterodactyl\Models\Nest;
use Illuminate\Http\Response;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Services\Nests\NestUpdateService;
use Pterodactyl\Services\Nests\NestCreationService;
use Pterodactyl\Services\Nests\NestDeletionService;
use Pterodactyl\Services\Eggs\Sharing\EggImporterService;
use Pterodactyl\Contracts\Repository\NestRepositoryInterface;
use Pterodactyl\Http\Requests\Admin\Egg\EggImportFormRequest;
use Pterodactyl\Http\Requests\Admin\Nest\StoreNestFormRequest;

class NestController extends AdminApiController
{
    public function __construct(
        private EggImporterService $importerService,
        private NestCreationService $nestCreationService,
        private NestDeletionService $nestDeletionService,
        private NestRepositoryInterface $repository,
        private NestUpdateService $nestUpdateService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        if ($request->boolean('include_eggs')) {
            $nests = Nest::query()->with('eggs.variables')->withCount(['eggs', 'servers'])->get();
        } else {
            $nests = $this->repository->getWithCounts();
        }

        return response()->json([
            'data' => $nests,
        ]);
    }

    public function store(StoreNestFormRequest $request): JsonResponse
    {
        $nest = $this->nestCreationService->handle($request->normalize());

        return response()->json([
            'data' => $nest->loadCount(['eggs', 'servers']),
        ], 201);
    }

    public function show(Nest $nest): JsonResponse
    {
        $nest = $this->repository->getWithEggServers($nest->id);

        return response()->json([
            'data' => $nest,
        ]);
    }

    public function update(StoreNestFormRequest $request, Nest $nest): JsonResponse
    {
        $updated = $this->nestUpdateService->handle($nest->id, $request->normalize());

        return response()->json([
            'data' => $updated->loadCount(['eggs', 'servers']),
        ]);
    }

    public function destroy(Nest $nest): Response
    {
        $this->nestDeletionService->handle($nest->id);

        return response('', 204);
    }

    public function import(EggImportFormRequest $request): JsonResponse
    {
        $egg = $this->importerService->handle(
            $request->file('import_file'),
            (int) $request->input('import_to_nest')
        );

        return response()->json([
            'data' => $egg->load(['nest', 'variables']),
        ], 201);
    }
}
