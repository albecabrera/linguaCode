<?php
declare(strict_types=1);

const ROOM_TTL = 43200;
const DATA_DIR = __DIR__ . '/data';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['ok' => false, 'error' => 'method-not-allowed']);
}

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents('php://input') ?: '', true);
if (!is_array($input) || json_last_error() !== JSON_ERROR_NONE) {
    respond(400, ['ok' => false, 'error' => 'malformed-json']);
}

pruneRooms();
$room = $input['room'] ?? null;
if (!is_string($room) || !preg_match('/^[A-Za-z0-9_-]{2,64}$/', $room)) {
    respond(400, ['ok' => false, 'error' => 'invalid-room']);
}
$path = DATA_DIR . '/' . $room . '.json';

switch ($action) {
    case 'create':
        createRoom($path, $input);
        break;
    case 'join':
        joinRoom($path, $input);
        break;
    case 'state':
        readRoom($path);
        break;
    case 'update':
        updateRoom($path, $input);
        break;
    default:
        respond(400, ['ok' => false, 'error' => 'unknown-action']);
}

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function ensureDataDir(): void
{
    if (!is_dir(DATA_DIR) && !mkdir(DATA_DIR, 0775, true) && !is_dir(DATA_DIR)) {
        respond(500, ['ok' => false, 'error' => 'data-directory-unavailable']);
    }
}

function openLocked(string $path, string $mode): mixed
{
    ensureDataDir();
    $handle = fopen($path, $mode);
    if ($handle === false || !flock($handle, LOCK_EX)) {
        if (is_resource($handle)) fclose($handle);
        respond(500, ['ok' => false, 'error' => 'room-lock-failed']);
    }
    return $handle;
}

function readLocked(mixed $handle): ?array
{
    rewind($handle);
    $raw = stream_get_contents($handle);
    if ($raw === false || trim($raw) === '') return null;
    $state = json_decode($raw, true);
    return is_array($state) ? $state : null;
}

function writeLocked(mixed $handle, array $state): void
{
    rewind($handle);
    ftruncate($handle, 0);
    $json = json_encode($state, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false || fwrite($handle, $json) === false) {
        respond(500, ['ok' => false, 'error' => 'room-write-failed']);
    }
    fflush($handle);
}

function closeLocked(mixed $handle): void
{
    flock($handle, LOCK_UN);
    fclose($handle);
}

function requireFile(string $path): mixed
{
    if (!is_file($path)) respond(404, ['ok' => false, 'error' => 'unknown-room']);
    return openLocked($path, 'c+');
}

function createRoom(string $path, array $input): void
{
    if (!isset($input['hostKey']) || !is_string($input['hostKey']) || $input['hostKey'] === '' || !isset($input['state']) || !is_array($input['state'])) {
        respond(400, ['ok' => false, 'error' => 'invalid-create']);
    }
    $state = $input['state'];
    $state['hostKey'] = $input['hostKey'];
    $state['players'] = isset($state['players']) && is_array($state['players']) ? array_values($state['players']) : [];
    $state['updatedAt'] = time();
    $handle = openLocked($path, 'c+');
    writeLocked($handle, $state);
    closeLocked($handle);
    respond(200, ['ok' => true, 'state' => $state]);
}

function joinRoom(string $path, array $input): void
{
    if (!isset($input['nickname']) || !is_string($input['nickname'])) {
        respond(400, ['ok' => false, 'error' => 'invalid-nickname']);
    }
    $nickname = trim($input['nickname']);
    $length = function_exists('mb_strlen') ? mb_strlen($nickname, 'UTF-8') : preg_match_all('/./us', $nickname);
    if ($length === false || $length < 2 || $length > 16 || preg_match('/[[:cntrl:]]/u', $nickname)) {
        respond(400, ['ok' => false, 'error' => 'invalid-nickname']);
    }
    $handle = requireFile($path);
    $state = readLocked($handle);
    if (!is_array($state)) {
        closeLocked($handle);
        respond(500, ['ok' => false, 'error' => 'invalid-room-state']);
    }
    $lower = static fn(string $value): string => function_exists('mb_strtolower') ? mb_strtolower($value, 'UTF-8') : strtolower($value);
    foreach (($state['players'] ?? []) as $player) {
        if (is_array($player) && isset($player['nickname']) && $lower((string) $player['nickname']) === $lower($nickname)) {
            closeLocked($handle);
            respond(400, ['ok' => false, 'error' => 'nickname-taken']);
        }
    }
    $playerId = 'p' . bin2hex(random_bytes(6));
    $state['players'][] = ['id' => $playerId, 'nickname' => $nickname];
    $state['updatedAt'] = time();
    writeLocked($handle, $state);
    closeLocked($handle);
    respond(200, ['ok' => true, 'playerId' => $playerId, 'state' => $state]);
}

function readRoom(string $path): void
{
    $handle = requireFile($path);
    $state = readLocked($handle);
    if (is_array($state)) touch($path);
    closeLocked($handle);
    if (!is_array($state)) respond(500, ['ok' => false, 'error' => 'invalid-room-state']);
    respond(200, ['ok' => true, 'state' => $state]);
}

function updateRoom(string $path, array $input): void
{
    if (!isset($input['hostKey']) || !is_string($input['hostKey']) || !isset($input['state']) || !is_array($input['state'])) {
        respond(400, ['ok' => false, 'error' => 'invalid-update']);
    }
    $handle = requireFile($path);
    $current = readLocked($handle);
    if (!is_array($current)) {
        closeLocked($handle);
        respond(500, ['ok' => false, 'error' => 'invalid-room-state']);
    }
    if (!hash_equals((string) ($current['hostKey'] ?? ''), $input['hostKey'])) {
        closeLocked($handle);
        respond(403, ['ok' => false, 'error' => 'forbidden']);
    }
    $state = $input['state'];
    $state['hostKey'] = $current['hostKey'];
    $state['updatedAt'] = time();
    writeLocked($handle, $state);
    closeLocked($handle);
    respond(200, ['ok' => true, 'state' => $state]);
}

function pruneRooms(): void
{
    ensureDataDir();
    foreach (glob(DATA_DIR . '/*.json') ?: [] as $path) {
        if (is_file($path) && (time() - (int) filemtime($path)) > ROOM_TTL) @unlink($path);
    }
}
