<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Illuminate\Support\Str;
use Illuminate\Http\Request;
use Pterodactyl\Models\Node;
use Illuminate\Http\Response;
use Pterodactyl\Models\ApiKey;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Models\Allocation;
use Spatie\QueryBuilder\QueryBuilder;
use Spatie\QueryBuilder\AllowedFilter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Contracts\Encryption\Encrypter;
use Pterodactyl\Services\Api\KeyCreationService;
use Pterodactyl\Services\Nodes\NodeUpdateService;
use Pterodactyl\Services\Nodes\NodeCreationService;
use Pterodactyl\Services\Nodes\NodeDeletionService;
use Pterodactyl\Repositories\Eloquent\NodeRepository;
use Pterodactyl\Services\Allocations\AssignmentService;
use Pterodactyl\Http\Requests\Admin\Node\NodeFormRequest;
use Pterodactyl\Repositories\Eloquent\ServerRepository;
use Pterodactyl\Repositories\Wings\DaemonConfigurationRepository;
use Pterodactyl\Http\Requests\Admin\Node\AllocationFormRequest;
use Pterodactyl\Services\Allocations\AllocationDeletionService;
use Pterodactyl\Contracts\Repository\AllocationRepositoryInterface;
use Pterodactyl\Exceptions\Http\Connection\DaemonConnectionException;
use Pterodactyl\Http\Requests\Admin\Node\AllocationAliasFormRequest;
use Pterodactyl\Exceptions\Service\Node\ConfigurationNotPersistedException;

class NodeController extends AdminApiController
{
    public function __construct(
        private AllocationDeletionService $allocationDeletionService,
        private AllocationRepositoryInterface $allocationRepository,
        private AssignmentService $assignmentService,
        private DaemonConfigurationRepository $daemonConfigurationRepository,
        private Encrypter $encrypter,
        private KeyCreationService $keyCreationService,
        private NodeCreationService $creationService,
        private NodeDeletionService $deletionService,
        private NodeRepository $repository,
        private NodeUpdateService $updateService,
        private ServerRepository $serverRepository,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $nodes = QueryBuilder::for(
            Node::query()
                ->with('location:id,short,long')
                ->withCount('servers')
                ->withSum('servers', 'memory')
                ->withSum('servers', 'disk')
        )
            ->allowedFilters([
                'uuid',
                'name',
                AllowedFilter::exact('location_id'),
                AllowedFilter::callback('search', function (Builder $builder, $value) {
                    $term = mb_strtolower(trim((string) $value));
                    if ($term === '') {
                        return;
                    }

                    $builder->where(function (Builder $q) use ($term) {
                        $q->whereRaw('LOWER(name) LIKE ?', ["%{$term}%"])
                            ->orWhereRaw('LOWER(fqdn) LIKE ?', ["%{$term}%"])
                            ->orWhere('uuid', 'LIKE', "{$term}%");
                    });
                }),
            ])
            ->defaultSort('id')
            ->allowedSorts(['id', 'name', 'memory', 'disk'])
            ->paginate($this->perPage($request, 25));

        $nodes->getCollection()->transform(fn (Node $node) => $this->serializeNode($node));

        return $this->paginateResponse($nodes);
    }

    public function store(NodeFormRequest $request): JsonResponse
    {
        $node = $this->creationService->handle($request->normalize());
        $node->load('location')->loadCount('servers');

        return response()->json([
            'data' => $this->serializeNode($node),
        ], 201);
    }

    public function show(Node $node): JsonResponse
    {
        $node->loadMissing('location')->loadCount('servers');
        $rawStats = $this->repository->getUsageStatsRaw($node);

        $stats = [
            'memory' => [
                'value' => (int) ($rawStats['memory']['value'] ?? 0),
                'max' => (int) ($rawStats['memory']['max'] ?? 0),
            ],
            'disk' => [
                'value' => (int) ($rawStats['disk']['value'] ?? 0),
                'max' => (int) ($rawStats['disk']['max'] ?? 0),
            ],
        ];

        return response()->json([
            'data' => $this->serializeNode($node),
            'stats' => $stats,
        ]);
    }

    public function update(NodeFormRequest $request, Node $node): JsonResponse
    {
        $resetSecret = $request->boolean('reset_secret') || $request->input('reset_secret') === 'on';

        try {
            $updated = $this->updateService->handle($node, $request->normalize(), $resetSecret);
            $updated->load('location')->loadCount('servers');

            return response()->json([
                'data' => $this->serializeNode($updated),
                'daemon_synced' => true,
            ]);
        } catch (ConfigurationNotPersistedException $exception) {
            $fresh = $node->fresh('location');
            if ($fresh) {
                $fresh->loadCount('servers');
            }

            return response()->json([
                'data' => $this->serializeNode($fresh ?? $node),
                'daemon_synced' => false,
                'warning' => $exception->getMessage(),
            ]);
        }
    }

    protected function serializeNode(Node $node): array
    {
        return array_merge($node->toArray(), [
            'daemon_listen' => (int) $node->daemonListen,
            'daemon_sftp' => (int) $node->daemonSFTP,
            'daemon_base' => (string) $node->daemonBase,
            'servers_count' => (int) ($node->servers_count ?? 0),
            'servers_sum_memory' => (int) ($node->servers_sum_memory ?? 0),
            'servers_sum_disk' => (int) ($node->servers_sum_disk ?? 0),
        ]);
    }

    public function destroy(Node $node): Response
    {
        $this->deletionService->handle($node);

        return response('', 204);
    }

    public function systemInfo(Node $node): JsonResponse
    {
        try {
            $data = $this->daemonConfigurationRepository->setNode($node)->getSystemInformation();
        } catch (DaemonConnectionException $exception) {
            return $this->errorResponse(
                'Unable to connect to Wings daemon on this node: ' . $exception->getMessage(),
                502,
                'DaemonConnectionException'
            );
        }

        return response()->json([
            'version' => $data['version'] ?? '',
            'system' => [
                'type' => Str::title($data['os'] ?? 'Unknown'),
                'arch' => $data['architecture'] ?? '--',
                'release' => $data['kernel_version'] ?? '--',
                'cpus' => (int) ($data['cpu_count'] ?? 0),
            ],
            'raw' => $data,
        ]);
    }

    public function configuration(Node $node): JsonResponse
    {
        return response()->json([
            'configuration' => $node->getConfiguration(),
            'yaml' => $node->getYamlConfiguration(),
        ]);
    }

    public function token(Request $request, Node $node): JsonResponse
    {
        $key = ApiKey::query()
            ->where('user_id', $request->user()->id)
            ->where('key_type', ApiKey::TYPE_APPLICATION)
            ->where('r_nodes', 3)
            ->first();

        if (!$key) {
            $key = $this->keyCreationService->setKeyType(ApiKey::TYPE_APPLICATION)->handle([
                'user_id' => $request->user()->id,
                'memo' => 'Automatically generated node deployment key.',
                'allowed_ips' => [],
            ], ['r_nodes' => 3]);
        }

        return response()->json([
            'node' => $node->id,
            'token' => $key->identifier . $this->encrypter->decrypt($key->token),
        ]);
    }

    public function servers(Request $request, Node $node): JsonResponse
    {
        $servers = $this->serverRepository->loadAllServersForNode($node->id, $this->perPage($request, 25));

        return $this->paginateResponse($servers);
    }

    public function allocations(Request $request, Node $node): JsonResponse
    {
        $query = $node->allocations()
            ->with('server:id,uuid,name')
            ->orderByRaw('server_id IS NOT NULL DESC, server_id IS NULL')
            ->orderByRaw('INET_ATON(ip) ASC')
            ->orderBy('port');

        if ($request->filled('filter.ip')) {
            $query->where('ip', $request->input('filter.ip'));
        }

        if ($request->boolean('filter.unassigned')) {
            $query->whereNull('server_id');
        }

        if ($request->filled('filter.search')) {
            $term = trim((string) $request->input('filter.search'));
            $query->where(function (Builder $q) use ($term) {
                $q->where('ip', 'LIKE', "%{$term}%")
                    ->orWhere('ip_alias', 'LIKE', "%{$term}%")
                    ->orWhere('port', $term);
            });
        }

        $allocations = $query->paginate($this->perPage($request, 50));

        $ips = Allocation::query()
            ->where('node_id', $node->id)
            ->groupBy('ip')
            ->orderByRaw('INET_ATON(ip) ASC')
            ->pluck('ip');

        return $this->paginateResponse($allocations, ['ips' => $ips]);
    }

    public function createAllocations(AllocationFormRequest $request, Node $node): JsonResponse
    {
        $this->assignmentService->handle($node, $request->normalize());

        return response()->json(['created' => true], 201);
    }

    public function aliasAllocation(AllocationAliasFormRequest $request, Node $node): JsonResponse
    {
        /** @var Allocation $allocation */
        $allocation = $node->allocations()->findOrFail($request->input('allocation_id'));

        $this->allocationRepository->update($allocation->id, [
            'ip_alias' => empty($request->input('alias')) ? null : $request->input('alias'),
        ]);

        return response()->json([
            'data' => $allocation->fresh('server:id,uuid,name'),
        ]);
    }

    public function removeAllocations(Request $request, Node $node): Response
    {
        if ($request->filled('ip')) {
            $this->allocationRepository->deleteWhere([
                ['node_id', '=', $node->id],
                ['server_id', '=', null],
                ['ip', '=', $request->input('ip')],
            ]);

            return response('', 204);
        }

        $validated = $request->validate([
            'allocations' => 'required|array|min:1',
        ]);

        foreach ($validated['allocations'] as $rawAllocation) {
            $id = is_array($rawAllocation) ? ($rawAllocation['id'] ?? null) : $rawAllocation;
            if (!$id) {
                continue;
            }

            /** @var Allocation $allocation */
            $allocation = $node->allocations()->findOrFail((int) $id);
            $this->allocationDeletionService->handle($allocation);
        }

        return response('', 204);
    }

    public function deleteAllocation(Node $node, Allocation $allocation): Response
    {
        if ((int) $allocation->node_id !== (int) $node->id) {
            abort(404);
        }

        $this->allocationDeletionService->handle($allocation);

        return response('', 204);
    }
}
