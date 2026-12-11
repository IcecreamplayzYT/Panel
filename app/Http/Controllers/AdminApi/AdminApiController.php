<?php

namespace Pterodactyl\Http\Controllers\AdminApi;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Http\Controllers\Controller;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

abstract class AdminApiController extends Controller
{
    protected function perPage(Request $request, int $default = 25, int $max = 100): int
    {
        $perPage = (int) $request->query('per_page', $default);

        return max(1, min($perPage, $max));
    }

    protected function paginateResponse(LengthAwarePaginator $paginator, array $extra = [], int $status = 200): JsonResponse
    {
        return response()->json(array_merge([
            'data' => $paginator->items(),
            'meta' => [
                'pagination' => [
                    'total' => $paginator->total(),
                    'count' => count($paginator->items()),
                    'per_page' => $paginator->perPage(),
                    'current_page' => $paginator->currentPage(),
                    'total_pages' => $paginator->lastPage(),
                ],
            ],
        ], $extra), $status);
    }

    protected function errorResponse(string $detail, int $status = 400, string $code = 'Error'): JsonResponse
    {
        return response()->json([
            'errors' => [
                [
                    'code' => $code,
                    'status' => (string) $status,
                    'detail' => $detail,
                ],
            ],
        ], $status);
    }
}
