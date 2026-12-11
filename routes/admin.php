<?php

use Illuminate\Support\Facades\Route;
use Pterodactyl\Http\Controllers\Admin;
use Pterodactyl\Http\Controllers\AdminApi;

Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.index');

/*
|--------------------------------------------------------------------------
| Admin JSON API & API Key SPA Routes
|--------------------------------------------------------------------------
|
| Endpoint: /admin/api/*
|
*/
Route::group(['prefix' => 'api'], function () {
    // SPA routes for /admin/api and /admin/api/new
    Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.api.index');
    Route::get('/new', [Admin\BaseController::class, 'index'])->name('admin.api.new');

    // Legacy non-GET API key endpoints kept for backwards compatibility
    Route::post('/new', [Admin\ApiController::class, 'store']);
    Route::delete('/revoke/{identifier}', [Admin\ApiController::class, 'delete'])->name('admin.api.delete');

    // Overview
    Route::get('/overview', [AdminApi\OverviewController::class, 'index'])->name('admin.api.overview');

    // Settings
    Route::group(['prefix' => 'settings'], function () {
        Route::get('/', [AdminApi\SettingsController::class, 'index']);
        Route::patch('/', [AdminApi\SettingsController::class, 'update']);
        Route::get('/mail', [AdminApi\SettingsController::class, 'mail']);
        Route::patch('/mail', [AdminApi\SettingsController::class, 'updateMail']);
        Route::post('/mail/test', [AdminApi\SettingsController::class, 'testMail']);
        Route::get('/advanced', [AdminApi\SettingsController::class, 'advanced']);
        Route::patch('/advanced', [AdminApi\SettingsController::class, 'updateAdvanced']);
    });

    // Application API Keys
    Route::group(['prefix' => 'api-keys'], function () {
        Route::get('/', [AdminApi\ApiKeyController::class, 'index']);
        Route::post('/', [AdminApi\ApiKeyController::class, 'store']);
        Route::delete('/{identifier}', [AdminApi\ApiKeyController::class, 'destroy']);
    });

    // Database Hosts
    Route::group(['prefix' => 'databases'], function () {
        Route::get('/', [AdminApi\DatabaseHostController::class, 'index']);
        Route::post('/', [AdminApi\DatabaseHostController::class, 'store']);
        Route::get('/{host:id}', [AdminApi\DatabaseHostController::class, 'show']);
        Route::patch('/{host:id}', [AdminApi\DatabaseHostController::class, 'update']);
        Route::delete('/{host:id}', [AdminApi\DatabaseHostController::class, 'destroy']);
    });

    // Locations
    Route::group(['prefix' => 'locations'], function () {
        Route::get('/', [AdminApi\LocationController::class, 'index']);
        Route::post('/', [AdminApi\LocationController::class, 'store']);
        Route::get('/{location:id}', [AdminApi\LocationController::class, 'show']);
        Route::patch('/{location:id}', [AdminApi\LocationController::class, 'update']);
        Route::delete('/{location:id}', [AdminApi\LocationController::class, 'destroy']);
    });

    // Users
    Route::group(['prefix' => 'users'], function () {
        Route::get('/', [AdminApi\UserController::class, 'index']);
        Route::post('/', [AdminApi\UserController::class, 'store']);
        Route::get('/{user:id}', [AdminApi\UserController::class, 'show']);
        Route::patch('/{user:id}', [AdminApi\UserController::class, 'update']);
        Route::delete('/{user:id}', [AdminApi\UserController::class, 'destroy']);
    });

    // Mounts
    Route::group(['prefix' => 'mounts'], function () {
        Route::get('/', [AdminApi\MountController::class, 'index']);
        Route::post('/', [AdminApi\MountController::class, 'store']);
        Route::get('/{mount:id}', [AdminApi\MountController::class, 'show']);
        Route::patch('/{mount:id}', [AdminApi\MountController::class, 'update']);
        Route::delete('/{mount:id}', [AdminApi\MountController::class, 'destroy']);
        Route::post('/{mount:id}/eggs', [AdminApi\MountController::class, 'addEggs']);
        Route::delete('/{mount:id}/eggs/{egg_id?}', [AdminApi\MountController::class, 'removeEggs']);
        Route::post('/{mount:id}/nodes', [AdminApi\MountController::class, 'addNodes']);
        Route::delete('/{mount:id}/nodes/{node_id?}', [AdminApi\MountController::class, 'removeNodes']);
    });

    // Nodes
    Route::group(['prefix' => 'nodes'], function () {
        Route::get('/', [AdminApi\NodeController::class, 'index']);
        Route::post('/', [AdminApi\NodeController::class, 'store']);
        Route::get('/{node:id}', [AdminApi\NodeController::class, 'show']);
        Route::patch('/{node:id}', [AdminApi\NodeController::class, 'update']);
        Route::delete('/{node:id}', [AdminApi\NodeController::class, 'destroy']);
        Route::get('/{node:id}/system-info', [AdminApi\NodeController::class, 'systemInfo']);
        Route::get('/{node:id}/configuration', [AdminApi\NodeController::class, 'configuration']);
        Route::post('/{node:id}/token', [AdminApi\NodeController::class, 'token']);
        Route::get('/{node:id}/servers', [AdminApi\NodeController::class, 'servers']);
        Route::get('/{node:id}/allocations', [AdminApi\NodeController::class, 'allocations']);
        Route::post('/{node:id}/allocations', [AdminApi\NodeController::class, 'createAllocations']);
        Route::post('/{node:id}/allocations/alias', [AdminApi\NodeController::class, 'aliasAllocation']);
        Route::post('/{node:id}/allocations/remove', [AdminApi\NodeController::class, 'removeAllocations']);
        Route::delete('/{node:id}/allocations/{allocation:id}', [AdminApi\NodeController::class, 'deleteAllocation']);
    });

    // Servers
    Route::group(['prefix' => 'servers'], function () {
        Route::get('/', [AdminApi\ServerController::class, 'index']);
        Route::post('/', [AdminApi\ServerController::class, 'store']);
        Route::get('/{server:id}', [AdminApi\ServerController::class, 'show']);
        Route::delete('/{server:id}', [AdminApi\ServerController::class, 'destroy']);
        Route::patch('/{server:id}/details', [AdminApi\ServerController::class, 'details']);
        Route::post('/{server:id}/build', [AdminApi\ServerController::class, 'build']);
        Route::post('/{server:id}/startup', [AdminApi\ServerController::class, 'startup']);
        Route::post('/{server:id}/databases', [AdminApi\ServerController::class, 'createDatabase']);
        Route::patch('/{server:id}/databases', [AdminApi\ServerController::class, 'resetDatabasePassword']);
        Route::delete('/{server:id}/databases/{database_id?}', [AdminApi\ServerController::class, 'deleteDatabase']);
        Route::post('/{server:id}/mounts', [AdminApi\ServerController::class, 'addMount']);
        Route::delete('/{server:id}/mounts/{mount_id?}', [AdminApi\ServerController::class, 'deleteMount']);
        Route::post('/{server:id}/manage/{action}', [AdminApi\ServerController::class, 'manage'])
            ->where('action', 'toggle|suspension|reinstall|transfer');
    });

    // Nests
    Route::group(['prefix' => 'nests'], function () {
        Route::get('/', [AdminApi\NestController::class, 'index']);
        Route::post('/', [AdminApi\NestController::class, 'store']);
        Route::post('/import', [AdminApi\NestController::class, 'import']);
        Route::get('/{nest:id}', [AdminApi\NestController::class, 'show']);
        Route::patch('/{nest:id}', [AdminApi\NestController::class, 'update']);
        Route::delete('/{nest:id}', [AdminApi\NestController::class, 'destroy']);
    });

    // Eggs
    Route::group(['prefix' => 'eggs'], function () {
        Route::get('/', [AdminApi\EggController::class, 'index']);
        Route::post('/', [AdminApi\EggController::class, 'store']);
        Route::get('/{egg:id}', [AdminApi\EggController::class, 'show']);
        Route::patch('/{egg:id}', [AdminApi\EggController::class, 'update']);
        Route::delete('/{egg:id}', [AdminApi\EggController::class, 'destroy']);
        Route::post('/{egg:id}/variables', [AdminApi\EggController::class, 'storeVariable']);
        Route::patch('/{egg:id}/variables/{variable_id?}', [AdminApi\EggController::class, 'updateVariable']);
        Route::delete('/{egg:id}/variables/{variable_id?}', [AdminApi\EggController::class, 'destroyVariable']);
        Route::patch('/{egg:id}/scripts', [AdminApi\EggController::class, 'updateScripts']);
    });
});

/*
|--------------------------------------------------------------------------
| Location Controller Routes
|--------------------------------------------------------------------------
|
| Endpoint: /admin/locations
|
*/
Route::group(['prefix' => 'locations'], function () {
    Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.locations');
    Route::get('/view/{location:id}', [Admin\BaseController::class, 'index'])->name('admin.locations.view');

    Route::post('/', [Admin\LocationController::class, 'create']);
    Route::patch('/view/{location:id}', [Admin\LocationController::class, 'update']);
});

/*
|--------------------------------------------------------------------------
| Database Controller Routes
|--------------------------------------------------------------------------
|
| Endpoint: /admin/databases
|
*/
Route::group(['prefix' => 'databases'], function () {
    Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.databases');
    Route::get('/view/{host:id}', [Admin\BaseController::class, 'index'])->name('admin.databases.view');

    Route::post('/', [Admin\DatabaseController::class, 'create']);
    Route::patch('/view/{host:id}', [Admin\DatabaseController::class, 'update']);
    Route::delete('/view/{host:id}', [Admin\DatabaseController::class, 'delete']);
});

/*
|--------------------------------------------------------------------------
| Settings Controller Routes
|--------------------------------------------------------------------------
|
| Endpoint: /admin/settings
|
*/
Route::group(['prefix' => 'settings'], function () {
    Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.settings');
    Route::get('/mail', [Admin\BaseController::class, 'index'])->name('admin.settings.mail');
    Route::get('/advanced', [Admin\BaseController::class, 'index'])->name('admin.settings.advanced');

    Route::post('/mail/test', [Admin\Settings\MailController::class, 'test'])->name('admin.settings.mail.test');

    Route::patch('/', [Admin\Settings\IndexController::class, 'update']);
    Route::patch('/mail', [Admin\Settings\MailController::class, 'update']);
    Route::patch('/advanced', [Admin\Settings\AdvancedController::class, 'update']);
});

/*
|--------------------------------------------------------------------------
| User Controller Routes
|--------------------------------------------------------------------------
|
| Endpoint: /admin/users
|
*/
Route::group(['prefix' => 'users'], function () {
    Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.users');
    Route::get('/accounts.json', [Admin\UserController::class, 'json'])->name('admin.users.json');
    Route::get('/new', [Admin\BaseController::class, 'index'])->name('admin.users.new');
    Route::get('/view/{user:id}', [Admin\BaseController::class, 'index'])->name('admin.users.view');

    Route::post('/new', [Admin\UserController::class, 'store']);

    Route::patch('/view/{user:id}', [Admin\UserController::class, 'update']);
    Route::delete('/view/{user:id}', [Admin\UserController::class, 'delete'])->name('admin.users.delete');
});

/*
|--------------------------------------------------------------------------
| Server Controller Routes
|--------------------------------------------------------------------------
|
| Endpoint: /admin/servers
|
*/
Route::group(['prefix' => 'servers'], function () {
    Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.servers');
    Route::get('/new', [Admin\BaseController::class, 'index'])->name('admin.servers.new');
    Route::get('/view/{server:id}', [Admin\BaseController::class, 'index'])->name('admin.servers.view');
    Route::get('/view/{server:id}/details', [Admin\BaseController::class, 'index'])->name('admin.servers.view.details');
    Route::get('/view/{server:id}/build', [Admin\BaseController::class, 'index'])->name('admin.servers.view.build');
    Route::get('/view/{server:id}/startup', [Admin\BaseController::class, 'index'])->name('admin.servers.view.startup');
    Route::get('/view/{server:id}/database', [Admin\BaseController::class, 'index'])->name('admin.servers.view.database');
    Route::get('/view/{server:id}/mounts', [Admin\BaseController::class, 'index'])->name('admin.servers.view.mounts');
    Route::get('/view/{server:id}/manage', [Admin\BaseController::class, 'index'])->name('admin.servers.view.manage');
    Route::get('/view/{server:id}/delete', [Admin\BaseController::class, 'index'])->name('admin.servers.view.delete');

    Route::post('/new', [Admin\Servers\CreateServerController::class, 'store']);
    Route::post('/view/{server:id}/build', [Admin\ServersController::class, 'updateBuild']);
    Route::post('/view/{server:id}/startup', [Admin\ServersController::class, 'saveStartup']);
    Route::post('/view/{server:id}/database', [Admin\ServersController::class, 'newDatabase']);
    Route::post('/view/{server:id}/mounts', [Admin\ServersController::class, 'addMount'])->name('admin.servers.view.mounts.store');
    Route::post('/view/{server:id}/manage/toggle', [Admin\ServersController::class, 'toggleInstall'])->name('admin.servers.view.manage.toggle');
    Route::post('/view/{server:id}/manage/suspension', [Admin\ServersController::class, 'manageSuspension'])->name('admin.servers.view.manage.suspension');
    Route::post('/view/{server:id}/manage/reinstall', [Admin\ServersController::class, 'reinstallServer'])->name('admin.servers.view.manage.reinstall');
    Route::post('/view/{server:id}/manage/transfer', [Admin\Servers\ServerTransferController::class, 'transfer'])->name('admin.servers.view.manage.transfer');
    Route::post('/view/{server:id}/delete', [Admin\ServersController::class, 'delete']);

    Route::patch('/view/{server:id}/details', [Admin\ServersController::class, 'setDetails']);
    Route::patch('/view/{server:id}/database', [Admin\ServersController::class, 'resetDatabasePassword']);

    Route::delete('/view/{server:id}/database/{database:id}/delete', [Admin\ServersController::class, 'deleteDatabase'])->name('admin.servers.view.database.delete');
    Route::delete('/view/{server:id}/mounts/{mount:id}', [Admin\ServersController::class, 'deleteMount'])
        ->name('admin.servers.view.mounts.delete');
});

/*
|--------------------------------------------------------------------------
| Node Controller Routes
|--------------------------------------------------------------------------
|
| Endpoint: /admin/nodes
|
*/
Route::group(['prefix' => 'nodes'], function () {
    Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.nodes');
    Route::get('/new', [Admin\BaseController::class, 'index'])->name('admin.nodes.new');
    Route::get('/view/{node:id}', [Admin\BaseController::class, 'index'])->name('admin.nodes.view');
    Route::get('/view/{node:id}/settings', [Admin\BaseController::class, 'index'])->name('admin.nodes.view.settings');
    Route::get('/view/{node:id}/configuration', [Admin\BaseController::class, 'index'])->name('admin.nodes.view.configuration');
    Route::get('/view/{node:id}/allocation', [Admin\BaseController::class, 'index'])->name('admin.nodes.view.allocation');
    Route::get('/view/{node:id}/servers', [Admin\BaseController::class, 'index'])->name('admin.nodes.view.servers');
    Route::get('/view/{node:id}/system-information', Admin\Nodes\SystemInformationController::class);

    Route::post('/new', [Admin\NodesController::class, 'store']);
    Route::post('/view/{node:id}/allocation', [Admin\NodesController::class, 'createAllocation']);
    Route::post('/view/{node:id}/allocation/remove', [Admin\NodesController::class, 'allocationRemoveBlock'])->name('admin.nodes.view.allocation.removeBlock');
    Route::post('/view/{node:id}/allocation/alias', [Admin\NodesController::class, 'allocationSetAlias'])->name('admin.nodes.view.allocation.setAlias');
    Route::post('/view/{node:id}/settings/token', Admin\NodeAutoDeployController::class)->name('admin.nodes.view.configuration.token');

    Route::patch('/view/{node:id}/settings', [Admin\NodesController::class, 'updateSettings']);

    Route::delete('/view/{node:id}/delete', [Admin\NodesController::class, 'delete'])->name('admin.nodes.view.delete');
    Route::delete('/view/{node:id}/allocation/remove/{allocation:id}', [Admin\NodesController::class, 'allocationRemoveSingle'])->name('admin.nodes.view.allocation.removeSingle');
    Route::delete('/view/{node:id}/allocations', [Admin\NodesController::class, 'allocationRemoveMultiple'])->name('admin.nodes.view.allocation.removeMultiple');
});

/*
|--------------------------------------------------------------------------
| Mount Controller Routes
|--------------------------------------------------------------------------
|
| Endpoint: /admin/mounts
|
*/
Route::group(['prefix' => 'mounts'], function () {
    Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.mounts');
    Route::get('/view/{mount:id}', [Admin\BaseController::class, 'index'])->name('admin.mounts.view');

    Route::post('/', [Admin\MountController::class, 'create']);
    Route::post('/{mount:id}/eggs', [Admin\MountController::class, 'addEggs'])->name('admin.mounts.eggs');
    Route::post('/{mount:id}/nodes', [Admin\MountController::class, 'addNodes'])->name('admin.mounts.nodes');

    Route::patch('/view/{mount:id}', [Admin\MountController::class, 'update']);

    Route::delete('/{mount:id}/eggs/{egg_id}', [Admin\MountController::class, 'deleteEgg']);
    Route::delete('/{mount:id}/nodes/{node_id}', [Admin\MountController::class, 'deleteNode']);
});

/*
|--------------------------------------------------------------------------
| Nest Controller Routes
|--------------------------------------------------------------------------
|
| Endpoint: /admin/nests
|
*/
Route::group(['prefix' => 'nests'], function () {
    Route::get('/', [Admin\BaseController::class, 'index'])->name('admin.nests');
    Route::get('/new', [Admin\BaseController::class, 'index'])->name('admin.nests.new');
    Route::get('/view/{nest:id}', [Admin\BaseController::class, 'index'])->name('admin.nests.view');
    Route::get('/egg/new', [Admin\BaseController::class, 'index'])->name('admin.nests.egg.new');
    Route::get('/egg/{egg:id}', [Admin\BaseController::class, 'index'])->name('admin.nests.egg.view');
    Route::get('/egg/{egg:id}/export', [Admin\Nests\EggShareController::class, 'export'])->name('admin.nests.egg.export');
    Route::get('/egg/{egg:id}/variables', [Admin\BaseController::class, 'index'])->name('admin.nests.egg.variables');
    Route::get('/egg/{egg:id}/scripts', [Admin\BaseController::class, 'index'])->name('admin.nests.egg.scripts');

    Route::post('/new', [Admin\Nests\NestController::class, 'store']);
    Route::post('/import', [Admin\Nests\EggShareController::class, 'import'])->name('admin.nests.egg.import');
    Route::post('/egg/new', [Admin\Nests\EggController::class, 'store']);
    Route::post('/egg/{egg:id}/variables', [Admin\Nests\EggVariableController::class, 'store']);

    Route::put('/egg/{egg:id}', [Admin\Nests\EggShareController::class, 'update']);

    Route::patch('/view/{nest:id}', [Admin\Nests\NestController::class, 'update']);
    Route::patch('/egg/{egg:id}', [Admin\Nests\EggController::class, 'update']);
    Route::patch('/egg/{egg:id}/scripts', [Admin\Nests\EggScriptController::class, 'update']);
    Route::patch('/egg/{egg:id}/variables/{variable:id}', [Admin\Nests\EggVariableController::class, 'update'])->name('admin.nests.egg.variables.edit');

    Route::delete('/view/{nest:id}', [Admin\Nests\NestController::class, 'destroy']);
    Route::delete('/egg/{egg:id}', [Admin\Nests\EggController::class, 'destroy']);
    Route::delete('/egg/{egg:id}/variables/{variable:id}', [Admin\Nests\EggVariableController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| Admin SPA Catch-All Fallback
|--------------------------------------------------------------------------
|
| Ensures deep-linked React SPA routes under /admin/* (excluding /admin/api/*)
| mount cleanly on browser refresh.
|
*/
Route::get('/{any?}', [Admin\BaseController::class, 'index'])
    ->where('any', '^(?!api\/).*')
    ->name('admin.fallback');
