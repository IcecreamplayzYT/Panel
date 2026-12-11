<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Ramsey\Uuid\Uuid;
use Illuminate\Http\Request;
use Pterodactyl\Models\Nest;
use Illuminate\Http\Response;
use Pterodactyl\Models\Mount;
use Pterodactyl\Models\Location;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Http\Requests\Admin\MountFormRequest;
use Pterodactyl\Repositories\Eloquent\MountRepository;

class MountController extends AdminApiController
{
    public function __construct(private MountRepository $repository)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => $this->repository->getAllWithDetails(),
        ]);
    }

    public function store(MountFormRequest $request): JsonResponse
    {
        $model = (new Mount())->fill($request->validated());
        $model->forceFill(['uuid' => Uuid::uuid4()->toString()]);
        $model->saveOrFail();

        return response()->json([
            'data' => $model->fresh()->loadCount('eggs', 'nodes'),
        ], 201);
    }

    public function show(Mount $mount): JsonResponse
    {
        return response()->json([
            'data' => $mount->load('eggs', 'nodes', 'servers'),
            'nests' => Nest::query()->with('eggs')->get(),
            'locations' => Location::query()->with('nodes')->get(),
        ]);
    }

    public function update(MountFormRequest $request, Mount $mount): JsonResponse
    {
        $mount->forceFill($request->validated())->save();

        return response()->json([
            'data' => $mount->fresh()->load('eggs', 'nodes', 'servers'),
        ]);
    }

    public function destroy(Mount $mount): Response
    {
        $mount->delete();

        return response('', 204);
    }

    public function addEggs(Request $request, Mount $mount): JsonResponse
    {
        $validated = $request->validate([
            'eggs' => 'required|array|min:1',
            'eggs.*' => 'integer|exists:eggs,id',
        ]);

        $mount->eggs()->syncWithoutDetaching($validated['eggs']);

        return response()->json([
            'data' => $mount->load('eggs', 'nodes'),
        ]);
    }

    public function removeEggs(Request $request, Mount $mount, ?int $egg = null): JsonResponse
    {
        if (!is_null($egg)) {
            $mount->eggs()->detach($egg);
        } elseif ($request->filled('egg_id')) {
            $mount->eggs()->detach((int) $request->input('egg_id'));
        } else {
            $validated = $request->validate([
                'eggs' => 'required|array|min:1',
                'eggs.*' => 'integer',
            ]);
            $mount->eggs()->detach($validated['eggs']);
        }

        return response()->json([
            'data' => $mount->load('eggs', 'nodes'),
        ]);
    }

    public function addNodes(Request $request, Mount $mount): JsonResponse
    {
        $validated = $request->validate([
            'nodes' => 'required|array|min:1',
            'nodes.*' => 'integer|exists:nodes,id',
        ]);

        $mount->nodes()->syncWithoutDetaching($validated['nodes']);

        return response()->json([
            'data' => $mount->load('eggs', 'nodes'),
        ]);
    }

    public function removeNodes(Request $request, Mount $mount, ?int $node = null): JsonResponse
    {
        if (!is_null($node)) {
            $mount->nodes()->detach($node);
        } elseif ($request->filled('node_id')) {
            $mount->nodes()->detach((int) $request->input('node_id'));
        } else {
            $validated = $request->validate([
                'nodes' => 'required|array|min:1',
                'nodes.*' => 'integer',
            ]);
            $mount->nodes()->detach($validated['nodes']);
        }

        return response()->json([
            'data' => $mount->load('eggs', 'nodes'),
        ]);
    }
}
