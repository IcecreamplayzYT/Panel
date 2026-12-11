<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Pterodactyl\Models\User;
use Pterodactyl\Models\Subuser;
use Illuminate\Http\JsonResponse;
use Spatie\QueryBuilder\QueryBuilder;
use Spatie\QueryBuilder\AllowedFilter;
use Illuminate\Database\Eloquent\Builder;
use Pterodactyl\Exceptions\DisplayException;
use Pterodactyl\Services\Users\UserUpdateService;
use Pterodactyl\Traits\Helpers\AvailableLanguages;
use Pterodactyl\Services\Users\UserCreationService;
use Pterodactyl\Services\Users\UserDeletionService;
use Pterodactyl\Http\Requests\Admin\UserFormRequest;
use Pterodactyl\Http\Requests\Admin\NewUserFormRequest;

class UserController extends AdminApiController
{
    use AvailableLanguages;

    public function __construct(
        private UserCreationService $creationService,
        private UserDeletionService $deletionService,
        private UserUpdateService $updateService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $query = User::query()
            ->select('users.*')
            ->selectRaw('COUNT(DISTINCT(subusers.id)) as subuser_of_count')
            ->selectRaw('COUNT(DISTINCT(servers.id)) as servers_count')
            ->leftJoin('subusers', 'subusers.user_id', '=', 'users.id')
            ->leftJoin('servers', 'servers.owner_id', '=', 'users.id')
            ->groupBy('users.id');

        $users = QueryBuilder::for($query)
            ->allowedFilters([
                'username',
                'email',
                'uuid',
                AllowedFilter::exact('root_admin'),
                AllowedFilter::callback('search', function (Builder $builder, $value) {
                    $term = mb_strtolower(trim((string) $value));
                    if ($term === '') {
                        return;
                    }

                    $builder->where(function (Builder $q) use ($term) {
                        $q->whereRaw('LOWER(users.username) LIKE ?', ["%{$term}%"])
                            ->orWhereRaw('LOWER(users.email) LIKE ?', ["%{$term}%"])
                            ->orWhereRaw('LOWER(users.name_first) LIKE ?', ["%{$term}%"])
                            ->orWhereRaw('LOWER(users.name_last) LIKE ?', ["%{$term}%"])
                            ->orWhere('users.uuid', 'LIKE', "{$term}%")
                            ->orWhere('users.external_id', $term);
                    });
                }),
            ])
            ->defaultSort('-root_admin')
            ->allowedSorts(['id', 'uuid', 'username', 'email', 'root_admin', 'created_at'])
            ->paginate($this->perPage($request, 25));

        return $this->paginateResponse($users, [
            'languages' => $this->getAvailableLanguages(true),
        ]);
    }

    public function store(NewUserFormRequest $request): JsonResponse
    {
        $user = $this->creationService->handle($request->normalize());
        $user->loadCount('servers');
        $user->setAttribute('subuser_of_count', 0);

        return response()->json([
            'data' => $user,
        ], 201);
    }

    public function show(User $user): JsonResponse
    {
        $user->loadCount('servers');
        $user->setAttribute('subuser_of_count', Subuser::query()->where('user_id', $user->id)->count());
        $user->load([
            'servers' => fn ($q) => $q->with(['node:id,name', 'allocation:id,ip,port'])->orderBy('id'),
        ]);

        return response()->json([
            'data' => $user,
            'languages' => $this->getAvailableLanguages(true),
        ]);
    }

    public function update(UserFormRequest $request, User $user): JsonResponse
    {
        $updated = $this->updateService
            ->setUserLevel(User::USER_LEVEL_ADMIN)
            ->handle($user, $request->normalize());
        $updated->loadCount('servers');
        $updated->setAttribute('subuser_of_count', Subuser::query()->where('user_id', $updated->id)->count());

        return response()->json([
            'data' => $updated,
        ]);
    }

    /**
     * @throws DisplayException
     */
    public function destroy(Request $request, User $user): Response
    {
        if ($request->user()->is($user)) {
            throw new DisplayException(__('admin/user.exceptions.delete_self'));
        }

        $this->deletionService->handle($user);

        return response('', 204);
    }
}
