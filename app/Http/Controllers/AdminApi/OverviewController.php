<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Pterodactyl\Models\Egg;
use Pterodactyl\Models\Nest;
use Pterodactyl\Models\Node;
use Pterodactyl\Models\User;
use Pterodactyl\Models\Mount;
use Pterodactyl\Models\Server;
use Pterodactyl\Models\Location;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Models\Allocation;
use Pterodactyl\Models\DatabaseHost;
use Pterodactyl\Services\Helpers\SoftwareVersionService;

class OverviewController extends AdminApiController
{
    public function __construct(private SoftwareVersionService $version)
    {
    }

    public function index(): JsonResponse
    {
        $nodes = Node::query()
            ->with('location:id,short,long')
            ->withCount('servers')
            ->withSum('servers', 'memory')
            ->withSum('servers', 'disk')
            ->orderBy('id')
            ->get();

        $memoryAllocated = 0;
        $memoryTotal = 0;
        $memoryTotalOver = 0;
        $diskAllocated = 0;
        $diskTotal = 0;
        $diskTotalOver = 0;

        $nodeSummaries = $nodes->map(function (Node $node) use (
            &$memoryAllocated,
            &$memoryTotal,
            &$memoryTotalOver,
            &$diskAllocated,
            &$diskTotal,
            &$diskTotalOver
        ) {
            $nodeMemAllocated = (int) ($node->servers_sum_memory ?? 0);
            $nodeDiskAllocated = (int) ($node->servers_sum_disk ?? 0);
            $nodeMemOver = $node->memory_overallocate > 0
                ? (int) round($node->memory * (1 + ($node->memory_overallocate / 100)))
                : $node->memory;
            $nodeDiskOver = $node->disk_overallocate > 0
                ? (int) round($node->disk * (1 + ($node->disk_overallocate / 100)))
                : $node->disk;

            $memoryAllocated += $nodeMemAllocated;
            $memoryTotal += $node->memory;
            $memoryTotalOver += $nodeMemOver;
            $diskAllocated += $nodeDiskAllocated;
            $diskTotal += $node->disk;
            $diskTotalOver += $nodeDiskOver;

            return [
                'id' => $node->id,
                'uuid' => $node->uuid,
                'name' => $node->name,
                'fqdn' => $node->fqdn,
                'scheme' => $node->scheme,
                'daemon_listen' => $node->daemonListen,
                'maintenance_mode' => $node->maintenance_mode,
                'location' => $node->location,
                'servers_count' => (int) ($node->servers_count ?? 0),
                'memory' => $node->memory,
                'memory_overallocate' => (int) $node->memory_overallocate,
                'memory_allocated' => $nodeMemAllocated,
                'disk' => $node->disk,
                'disk_overallocate' => (int) $node->disk_overallocate,
                'disk_allocated' => $nodeDiskAllocated,
            ];
        })->values();

        return response()->json([
            'version' => [
                'panel' => config('app.version'),
                'latest_panel' => $this->version->getPanel(),
                'is_latest' => $this->version->isLatestPanel(),
                'latest_daemon' => $this->version->getDaemon(),
                'discord' => $this->version->getDiscord(),
                'donations' => $this->version->getDonations(),
            ],
            'counts' => [
                'users' => User::query()->count(),
                'servers' => Server::query()->count(),
                'nodes' => $nodes->count(),
                'allocations' => Allocation::query()->count(),
                'allocations_assigned' => Allocation::query()->whereNotNull('server_id')->count(),
                'locations' => Location::query()->count(),
                'nests' => Nest::query()->count(),
                'eggs' => Egg::query()->count(),
                'database_hosts' => DatabaseHost::query()->count(),
                'mounts' => Mount::query()->count(),
            ],
            'resources' => [
                'memory' => [
                    'allocated' => $memoryAllocated,
                    'total' => $memoryTotal,
                    'total_with_overallocate' => $memoryTotalOver,
                    'percent' => $memoryTotalOver > 0 ? round(($memoryAllocated / $memoryTotalOver) * 100, 2) : 0,
                ],
                'disk' => [
                    'allocated' => $diskAllocated,
                    'total' => $diskTotal,
                    'total_with_overallocate' => $diskTotalOver,
                    'percent' => $diskTotalOver > 0 ? round(($diskAllocated / $diskTotalOver) * 100, 2) : 0,
                ],
            ],
            'nodes' => $nodeSummaries,
        ]);
    }
}
