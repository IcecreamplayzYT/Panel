<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Illuminate\Http\Request;
use Pterodactyl\Models\Egg;
use Illuminate\Http\Response;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Models\EggVariable;
use Pterodactyl\Services\Eggs\EggUpdateService;
use Pterodactyl\Services\Eggs\EggCreationService;
use Pterodactyl\Services\Eggs\EggDeletionService;
use Pterodactyl\Http\Requests\Admin\Egg\EggFormRequest;
use Pterodactyl\Contracts\Repository\EggRepositoryInterface;
use Pterodactyl\Services\Eggs\Scripts\InstallScriptService;
use Pterodactyl\Http\Requests\Admin\Egg\EggScriptFormRequest;
use Pterodactyl\Services\Eggs\Variables\VariableUpdateService;
use Pterodactyl\Http\Requests\Admin\Egg\EggVariableFormRequest;
use Pterodactyl\Services\Eggs\Variables\VariableCreationService;
use Pterodactyl\Contracts\Repository\EggVariableRepositoryInterface;

class EggController extends AdminApiController
{
    public function __construct(
        private EggCreationService $creationService,
        private EggDeletionService $deletionService,
        private EggRepositoryInterface $repository,
        private EggUpdateService $updateService,
        private EggVariableRepositoryInterface $variableRepository,
        private InstallScriptService $installScriptService,
        private VariableCreationService $variableCreationService,
        private VariableUpdateService $variableUpdateService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $eggs = Egg::query()
            ->when($request->filled('nest_id'), fn ($q) => $q->where('nest_id', $request->integer('nest_id')))
            ->with('nest:id,name')
            ->withCount(['servers', 'variables'])
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $eggs,
        ]);
    }

    public function store(EggFormRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['docker_images'] = $this->normalizeDockerImages($data['docker_images'] ?? null);

        $egg = $this->creationService->handle($data);

        return response()->json([
            'data' => $egg->load(['nest:id,name', 'variables']),
        ], 201);
    }

    public function show(Egg $egg): JsonResponse
    {
        $egg->load(['nest:id,name', 'variables', 'scriptFrom', 'configFrom']);

        $copyFromOptions = $this->repository->findWhere([
            ['copy_script_from', '=', null],
            ['nest_id', '=', $egg->nest_id],
            ['id', '!=', $egg->id],
        ]);

        $relyOnScript = $this->repository->findWhere([
            ['copy_script_from', '=', $egg->id],
        ]);

        $images = array_map(
            fn ($key, $value) => $key === $value ? $value : "{$key}|{$value}",
            array_keys($egg->docker_images ?? []),
            $egg->docker_images ?? [],
        );

        return response()->json([
            'data' => $egg,
            'images' => $images,
            'copy_from_options' => $copyFromOptions,
            'rely_on_script' => $relyOnScript,
        ]);
    }

    public function update(EggFormRequest $request, Egg $egg): JsonResponse
    {
        $data = $request->validated();
        $data['docker_images'] = $this->normalizeDockerImages($data['docker_images'] ?? null);

        $this->updateService->handle($egg, $data);

        return response()->json([
            'data' => $egg->fresh(['nest:id,name', 'variables', 'scriptFrom', 'configFrom']),
        ]);
    }

    public function destroy(Egg $egg): Response
    {
        $this->deletionService->handle($egg->id);

        return response('', 204);
    }

    public function storeVariable(EggVariableFormRequest $request, Egg $egg): JsonResponse
    {
        $variable = $this->variableCreationService->handle($egg->id, $request->normalize());

        return response()->json([
            'data' => $variable,
        ], 201);
    }

    public function updateVariable(EggVariableFormRequest $request, Egg $egg, ?int $variable_id = null): JsonResponse
    {
        $id = $variable_id ?? $request->input('variable_id') ?? $request->input('id');
        /** @var EggVariable $variable */
        $variable = $egg->variables()->findOrFail($id);

        $this->variableUpdateService->handle($variable, $request->normalize());

        return response()->json([
            'data' => $variable->fresh(),
        ]);
    }

    public function destroyVariable(Request $request, Egg $egg, ?int $variable_id = null): Response
    {
        $id = $variable_id ?? $request->input('variable_id') ?? $request->input('id') ?? $request->query('variable_id');
        /** @var EggVariable $variable */
        $variable = $egg->variables()->findOrFail($id);

        $this->variableRepository->delete($variable->id);

        return response('', 204);
    }

    public function updateScripts(EggScriptFormRequest $request, Egg $egg): JsonResponse
    {
        $this->installScriptService->handle($egg, $request->normalize());

        return response()->json([
            'data' => $egg->fresh(['nest:id,name', 'variables', 'scriptFrom', 'configFrom']),
        ]);
    }

    private function normalizeDockerImages(?string $input = null): array
    {
        $data = array_filter(array_map(fn ($value) => trim($value), explode("\n", $input ?? '')), fn ($v) => $v !== '');

        $images = [];
        foreach ($data as $value) {
            $parts = explode('|', $value, 2);
            $images[$parts[0]] = empty($parts[1]) ? $parts[0] : $parts[1];
        }

        return $images;
    }
}
