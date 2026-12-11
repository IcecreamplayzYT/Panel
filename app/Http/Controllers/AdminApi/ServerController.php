<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Pterodactyl\Models\User;
use Illuminate\Http\Response;
use Pterodactyl\Enum\JwtScope;
use Pterodactyl\Models\Mount;
use Pterodactyl\Models\Server;
use Pterodactyl\Models\Database;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Models\Allocation;
use Pterodactyl\Models\MountServer;
use Spatie\QueryBuilder\QueryBuilder;
use Pterodactyl\Models\ServerTransfer;
use Spatie\QueryBuilder\AllowedFilter;
use Illuminate\Database\ConnectionInterface;
use Pterodactyl\Exceptions\DisplayException;
use Pterodactyl\Services\Nodes\NodeJWTService;
use Illuminate\Validation\ValidationException;
use Pterodactyl\Models\Filters\AdminServerFilter;
use Pterodactyl\Services\Servers\SuspensionService;
use Pterodactyl\Repositories\Eloquent\NestRepository;
use Pterodactyl\Repositories\Eloquent\NodeRepository;
use Pterodactyl\Http\Requests\Admin\ServerFormRequest;
use Pterodactyl\Repositories\Eloquent\MountRepository;
use Pterodactyl\Services\Servers\EnvironmentService;
use Pterodactyl\Services\Servers\ServerCreationService;
use Pterodactyl\Services\Servers\ServerDeletionService;
use Pterodactyl\Services\Servers\ReinstallServerService;
use Pterodactyl\Exceptions\Model\DataValidationException;
use Pterodactyl\Services\Servers\BuildModificationService;
use Pterodactyl\Repositories\Wings\DaemonTransferRepository;
use Pterodactyl\Services\Databases\DatabasePasswordService;
use Pterodactyl\Services\Servers\DetailsModificationService;
use Pterodactyl\Services\Servers\StartupModificationService;
use Pterodactyl\Http\Requests\Admin\ServerDetailsFormRequest;
use Pterodactyl\Repositories\Eloquent\DatabaseHostRepository;
use Pterodactyl\Services\Databases\DatabaseManagementService;
use Pterodactyl\Contracts\Repository\ServerRepositoryInterface;
use Pterodactyl\Contracts\Repository\AllocationRepositoryInterface;
use Pterodactyl\Http\Requests\Admin\Servers\Databases\StoreServerDatabaseRequest;

class ServerController extends AdminApiController
{
    public function __construct(
        private AllocationRepositoryInterface $allocationRepository,
        private BuildModificationService $buildModificationService,
        private ConnectionInterface $connection,
        private DaemonTransferRepository $daemonTransferRepository,
        private DatabaseHostRepository $databaseHostRepository,
        private DatabaseManagementService $databaseManagementService,
        private DatabasePasswordService $databasePasswordService,
        private DetailsModificationService $detailsModificationService,
        private EnvironmentService $environmentService,
        private MountRepository $mountRepository,
        private NestRepository $nestRepository,
        private NodeJWTService $nodeJWTService,
        private NodeRepository $nodeRepository,
        private ReinstallServerService $reinstallService,
        private ServerCreationService $creationService,
        private ServerDeletionService $deletionService,
        private ServerRepositoryInterface $repository,
        private StartupModificationService $startupModificationService,
        private SuspensionService $suspensionService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $servers = QueryBuilder::for(
            Server::query()->with(['node:id,name,fqdn', 'user:id,username,email', 'allocation:id,ip,port', 'egg:id,name', 'nest:id,name'])
        )
            ->allowedFilters([
                AllowedFilter::exact('owner_id'),
                AllowedFilter::exact('node_id'),
                AllowedFilter::custom('search', new AdminServerFilter()),
                AllowedFilter::custom('*', new AdminServerFilter()),
            ])
            ->defaultSort('-id')
            ->allowedSorts(['id', 'name', 'memory', 'disk', 'created_at'])
            ->paginate($this->perPage($request, (int) config('pterodactyl.paginate.admin.servers', 25)));

        return $this->paginateResponse($servers);
    }

    public function store(ServerFormRequest $request): JsonResponse
    {
        $data = $request->except(['_token']);
        if (!empty($data['custom_image'])) {
            $data['image'] = $data['custom_image'];
            unset($data['custom_image']);
        }

        $server = $this->creationService->handle($data);

        return response()->json([
            'data' => $server->load(['node:id,name,fqdn', 'user:id,username,email', 'allocation:id,ip,port', 'egg:id,name', 'nest:id,name']),
        ], 201);
    }

    public function show(Server $server): JsonResponse
    {
        $server->load([
            'node:id,name,fqdn,scheme,daemonListen',
            'user:id,username,email,name_first,name_last',
            'allocation',
            'allocations',
            'nest',
            'egg.variables',
            'databases.host:id,name,host,port',
            'mounts',
            'variables',
        ]);

        $unassigned = Allocation::query()
            ->where('node_id', $server->node_id)
            ->whereNull('server_id')
            ->orderByRaw('INET_ATON(ip) ASC')
            ->orderBy('port')
            ->get();

        return response()->json([
            'data' => $server,
            'environment' => $this->environmentService->handle($server),
            'unassigned_allocations' => $unassigned,
            'available_mounts' => $this->mountRepository->getMountListForServer($server),
            'database_hosts' => $this->databaseHostRepository->all(),
            'nests' => $this->nestRepository->getWithEggs(),
        ]);
    }

    public function destroy(Request $request, Server $server): Response
    {
        $this->deletionService->withForce($request->boolean('force_delete'))->handle($server);

        return response('', 204);
    }

    public function details(ServerDetailsFormRequest $request, Server $server): JsonResponse
    {
        $updated = $this->detailsModificationService->handle($server, $request->normalize([
            'owner_id', 'external_id', 'name', 'description',
        ]));

        return response()->json([
            'data' => $updated->load(['node:id,name,fqdn', 'user:id,username,email', 'allocation:id,ip,port']),
        ]);
    }

    /**
     * @throws ValidationException
     */
    public function build(Request $request, Server $server): JsonResponse
    {
        try {
            $updated = $this->buildModificationService->handle($server, $request->only([
                'allocation_id', 'add_allocations', 'remove_allocations',
                'memory', 'swap', 'io', 'cpu', 'threads', 'disk',
                'database_limit', 'allocation_limit', 'backup_limit', 'oom_disabled',
            ]));
        } catch (DataValidationException $exception) {
            throw new ValidationException($exception->getValidator());
        }

        return response()->json([
            'data' => $updated->load(['allocation', 'allocations']),
        ]);
    }

    /**
     * @throws ValidationException
     */
    public function startup(Request $request, Server $server): JsonResponse
    {
        $data = $request->except('_token');
        if (!empty($data['custom_docker_image'])) {
            $data['docker_image'] = $data['custom_docker_image'];
            unset($data['custom_docker_image']);
        }

        try {
            $updated = $this->startupModificationService
                ->setUserLevel(User::USER_LEVEL_ADMIN)
                ->handle($server, $data);
        } catch (DataValidationException $exception) {
            throw new ValidationException($exception->getValidator());
        }

        return response()->json([
            'data' => $updated->load(['nest', 'egg', 'variables']),
            'environment' => $this->environmentService->handle($updated),
        ]);
    }

    public function createDatabase(StoreServerDatabaseRequest $request, Server $server): JsonResponse
    {
        $database = $this->databaseManagementService->create($server, [
            'database' => DatabaseManagementService::generateUniqueDatabaseName($request->input('database'), $server->id),
            'remote' => $request->input('remote'),
            'database_host_id' => $request->input('database_host_id'),
            'max_connections' => $request->input('max_connections'),
        ]);

        return response()->json([
            'data' => $database->load('host:id,name,host,port'),
        ], 201);
    }

    public function resetDatabasePassword(Request $request, Server $server): JsonResponse
    {
        $id = $request->input('database_id') ?? $request->input('database');
        /** @var Database $database */
        $database = $server->databases()->findOrFail($id);

        $this->databasePasswordService->handle($database);

        return response()->json([
            'data' => $database->fresh('host:id,name,host,port'),
        ]);
    }

    public function deleteDatabase(Request $request, Server $server, ?int $database_id = null): Response
    {
        $id = $database_id ?? $request->input('database_id') ?? $request->input('database') ?? $request->query('database_id');
        /** @var Database $database */
        $database = $server->databases()->findOrFail($id);

        $this->databaseManagementService->delete($database);

        return response('', 204);
    }

    public function addMount(Request $request, Server $server): JsonResponse
    {
        $validated = $request->validate([
            'mount_id' => 'required|integer|exists:mounts,id',
        ]);

        MountServer::query()->firstOrCreate([
            'mount_id' => $validated['mount_id'],
            'server_id' => $server->id,
        ]);

        return response()->json([
            'data' => $server->load('mounts'),
        ], 201);
    }

    public function deleteMount(Request $request, Server $server, ?int $mount_id = null): Response
    {
        $mountId = $mount_id ?? (int) ($request->input('mount_id') ?? $request->query('mount_id'));
        MountServer::query()
            ->where('mount_id', $mountId)
            ->where('server_id', $server->id)
            ->delete();

        return response('', 204);
    }

    /**
     * @throws DisplayException
     * @throws \Throwable
     */
    public function manage(Request $request, Server $server, string $action): JsonResponse
    {
        switch ($action) {
            case 'toggle':
                if ($server->status === Server::STATUS_INSTALL_FAILED) {
                    throw new DisplayException(trans('admin/server.exceptions.marked_as_failed'));
                }

                $this->repository->update($server->id, [
                    'status' => $server->isInstalled() ? Server::STATUS_INSTALLING : null,
                ], true, true);

                return response()->json(['data' => $server->fresh()]);

            case 'suspension':
                $validated = $request->validate([
                    'action' => 'required|string|in:suspend,unsuspend',
                ]);
                $this->suspensionService->toggle($server, $validated['action']);

                return response()->json(['data' => $server->fresh()]);

            case 'reinstall':
                $this->reinstallService->handle($server);

                return response()->json(['data' => $server->fresh()]);

            case 'transfer':
                return $this->handleTransfer($request, $server);

            default:
                abort(404);
        }
    }

    /**
     * @throws DisplayException
     * @throws \Throwable
     */
    private function handleTransfer(Request $request, Server $server): JsonResponse
    {
        $validated = $request->validate([
            'node_id' => 'required|exists:nodes,id',
            'allocation_id' => 'required|bail|unique:servers|exists:allocations,id',
            'allocation_additional' => 'nullable|array',
            'allocation_additional.*' => 'integer|exists:allocations,id',
        ]);

        $nodeId = (int) $validated['node_id'];
        $allocationId = (int) $validated['allocation_id'];
        $additionalAllocations = array_map('intval', $validated['allocation_additional'] ?? []);

        $node = $this->nodeRepository->getNodeWithResourceUsage($nodeId);
        if (!$node->isViable($server->memory, $server->disk)) {
            throw new DisplayException(trans('admin/server.alerts.transfer_not_viable'));
        }

        $server->validateTransferState();

        $transfer = $this->connection->transaction(function () use ($server, $nodeId, $allocationId, $additionalAllocations) {
            $transfer = new ServerTransfer();
            $transfer->server_id = $server->id;
            $transfer->old_node = $server->node_id;
            $transfer->new_node = $nodeId;
            $transfer->old_allocation = $server->allocation_id;
            $transfer->new_allocation = $allocationId;
            $transfer->old_additional_allocations = $server->allocations
                ->where('id', '!=', $server->allocation_id)
                ->pluck('id')
                ->values()
                ->toArray();
            $transfer->new_additional_allocations = $additionalAllocations;
            $transfer->save();

            $allocations = $additionalAllocations;
            $allocations[] = $allocationId;
            $unassigned = $this->allocationRepository->getUnassignedAllocationIds($nodeId);
            $updateIds = array_values(array_intersect($allocations, $unassigned));
            if (!empty($updateIds)) {
                $this->allocationRepository->updateWhereIn('id', $updateIds, ['server_id' => $server->id]);
            }

            $token = $this->nodeJWTService
                ->setExpiresAt(CarbonImmutable::now()->addMinutes(15))
                ->setSubject($server->uuid)
                ->setScopes(JwtScope::ServerTransfer)
                ->handle($transfer->newNode, $server->uuid);

            $this->daemonTransferRepository->setServer($server)->notify($transfer->newNode, $token);

            return $transfer;
        });

        return response()->json([
            'data' => $server->fresh(),
            'transfer' => $transfer,
        ]);
    }
}
