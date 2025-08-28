<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Redis;

class ChatbotCache
{
    // Scope the cache (per-tenant, per-user, or global). Example uses global.
    public static function scope(): string
    {
        return 'global'; // change to "org:{$orgId}" if multi-tenant
    }

    public static function versionKey(): string
    {
        return self::scope().':chatbots:version';
    }

    public static function dataKey(?int $version = null): string
    {
        $v = $version ?? Cache::get(self::versionKey(), 1);
        return self::scope().":chatbots:v{$v}:data";
    }

    public static function statusKey(?int $version = null): string
    {
        $v = $version ?? Cache::get(self::versionKey(), 1);
        return self::scope().":chatbots:v{$v}:status";
    }

    /** Mark cache invalid (bump version) */
    public static function invalidate(): void
    {
        Cache::increment(self::versionKey());
    }

    /** Put the full dataset in one key (simple path). */
    public static function putAll(array $rows, int $ttlMinutes = 720): void
    {
        $keyData = self::dataKey();
        $keyStatus = self::statusKey();
        Cache::put($keyData, $rows, now()->addMinutes($ttlMinutes));
        Cache::put($keyStatus, ['state' => 'ready', 'count' => count($rows)], now()->addMinutes($ttlMinutes));
    }

    public static function getAll(): ?array
    {
        return Cache::get(self::dataKey());
    }

    /** Status can be: empty|building|ready */
    public static function setBuilding(int $countSoFar = 0, int $ttlMinutes = 720): void
    {
        Cache::put(self::statusKey(), ['state' => 'building', 'count' => $countSoFar], now()->addMinutes($ttlMinutes));
    }

    public static function getStatus(): array
    {
        return Cache::get(self::statusKey(), ['state' => 'empty', 'count' => 0]);
    }
}