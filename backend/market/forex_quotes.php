<?php
/**
 * Live Forex quotes proxy for Twelve Data.
 * Keeps the API key server-side and caches all 4 symbols in one request to respect free-tier rate limits.
 *
 * Returns JSON: { source, configured, updated, stale, quotes: { EURUSD: { price, percent_change, bid, ask, ... } } }
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const SYMBOLS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'XAU/USD'];
const PAIR_KEYS = [
    'EUR/USD' => 'EURUSD',
    'GBP/USD' => 'GBPUSD',
    'USD/JPY' => 'USDJPY',
    'XAU/USD' => 'XAUUSD',
];
const CACHE_FILE = __DIR__ . '/cache/twelvedata_quotes.json';
const LAST_GOOD_FILE = __DIR__ . '/cache/twelvedata_last_good.json';
const BACKOFF_FILE = __DIR__ . '/cache/twelvedata_backoff.json';

function respond(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonFile(string $path): ?array
{
    if (!is_file($path)) {
        return null;
    }
    $data = @json_decode((string) file_get_contents($path), true);
    return is_array($data) ? $data : null;
}

function writeJsonFile(string $path, array $data): void
{
    $dir = dirname($path);
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    if (is_dir($dir) && is_writable($dir)) {
        @file_put_contents($path, json_encode($data), LOCK_EX);
    }
}

function numOrNull($value): ?float
{
    return ($value !== null && $value !== '' && is_numeric($value)) ? (float) $value : null;
}

/**
 * Turn one Twelve Data quote object into our internal quote shape.
 */
function normalizeQuote(array $entry): ?array
{
    $price = numOrNull($entry['price'] ?? null);
    if ($price === null) {
        $price = numOrNull($entry['close'] ?? null);
    }
    if ($price === null) {
        $price = numOrNull($entry['last'] ?? null);
    }
    if ($price === null || $price <= 0) {
        return null;
    }

    $pct = numOrNull($entry['percent_change'] ?? null);
    $prevClose = numOrNull($entry['previous_close'] ?? null);
    if ($pct === null && $prevClose !== null && $prevClose > 0) {
        $change = numOrNull($entry['change'] ?? null);
        if ($change !== null) {
            $pct = ($change / $prevClose) * 100;
        } else {
            $pct = (($price - $prevClose) / $prevClose) * 100;
        }
    }

    return [
        'price' => $price,
        'percent_change' => $pct,
        'previous_close' => $prevClose,
        'bid' => numOrNull($entry['bid'] ?? null),
        'ask' => numOrNull($entry['ask'] ?? null),
        'datetime' => $entry['datetime'] ?? null,
    ];
}

/**
 * Accept a symbol-keyed map, a {data: ...} wrapper, an array of quote objects,
 * or a single-object response such as {"symbol":"EUR/USD","close":1.0685,...}.
 */
function extractQuotes(array $json): array
{
    $entries = [];

    if (isset($json['data']) && is_array($json['data'])) {
        $entries = $json['data'];
    } else {
        $entries = $json;
    }

    $candidates = [];
    // Single-object response (Twelve Data free tier sometimes returns just one symbol)
    if (isset($entries['symbol']) && is_string($entries['symbol'])) {
        $candidates[$entries['symbol']] = $entries;
    }
    // Symbol-keyed associative map
    foreach (PAIR_KEYS as $tdSymbol => $internal) {
        foreach ([$tdSymbol, $internal] as $key) {
            if (isset($entries[$key]) && is_array($entries[$key])) {
                $candidates[$tdSymbol] = $entries[$key];
            }
        }
    }
    // Numeric-indexed list of quote objects
    foreach ($entries as $key => $value) {
        if (is_int($key) && is_array($value) && isset($value['symbol']) && is_string($value['symbol'])) {
            $candidates[$value['symbol']] = $value;
        }
    }

    $quotes = [];
    foreach ($candidates as $symbol => $entry) {
        $normalizedSymbol = strtoupper(str_replace('/', '', trim((string) $symbol)));
        $internal = null;
        foreach (PAIR_KEYS as $tdSymbol => $pairKey) {
            if (strtoupper(str_replace('/', '', $tdSymbol)) === $normalizedSymbol) {
                $internal = $pairKey;
                break;
            }
        }
        if ($internal === null) {
            continue;
        }
        if (isset($entry['code']) || (isset($entry['status']) && $entry['status'] === 'error')) {
            continue;
        }
        $quote = normalizeQuote($entry);
        if ($quote !== null) {
            $quotes[$internal] = $quote;
        }
    }

    return $quotes;
}

function buildPayload(array $quotes, bool $stale = false): array
{
    return [
        'source' => 'Twelve Data',
        'configured' => true,
        'updated' => gmdate('c'),
        'stale' => $stale,
        'quotes' => $quotes,
    ];
}

function failOrServeStale(string $error): void
{
    $backoff = readJsonFile(BACKOFF_FILE);
    if (!is_array($backoff) || ($backoff['retry_after'] ?? 0) <= time()) {
        // Avoid burning the 8 requests/min free tier on repeated failures
        writeJsonFile(BACKOFF_FILE, ['retry_after' => time() + 30, 'error' => $error]);
    }

    $lastGood = readJsonFile(LAST_GOOD_FILE);
    if (is_array($lastGood) && !empty($lastGood['quotes'])) {
        respond(buildPayload($lastGood['quotes'], true) + ['error' => $error]);
    }

    respond(['error' => $error, 'configured' => true], 502);
}

$configPath = dirname(__DIR__, 2) . '/config/twelvedata.php';
if (!is_file($configPath)) {
    respond([
        'error' => 'Twelve Data API key not configured.',
        'configured' => false,
    ], 503);
}

$config = require $configPath;
$apiKey = trim((string) ($config['api_key'] ?? ''));
if ($apiKey === '' || strpos($apiKey, 'YOUR_') === 0) {
    respond([
        'error' => 'Twelve Data API key is not set.',
        'configured' => false,
    ], 503);
}

$cacheSeconds = max(15, (int) ($config['cache_seconds'] ?? 20));

// Serve a short-lived cached response (all symbols in one shared cache)
$cached = readJsonFile(CACHE_FILE);
if (
    is_array($cached)
    && ($cached['expires_at'] ?? 0) > time()
    && is_array($cached['payload'] ?? null)
    && !empty($cached['payload']['quotes'])
) {
    respond($cached['payload']);
}

$lastGood = readJsonFile(LAST_GOOD_FILE);
$lastGoodQuotes = (is_array($lastGood) && is_array($lastGood['quotes'] ?? null)) ? $lastGood['quotes'] : [];

// Respect a short backoff after rate-limit/network errors while showing last known prices
$backoff = readJsonFile(BACKOFF_FILE);
if (
    $lastGoodQuotes
    && is_array($backoff)
    && ($backoff['retry_after'] ?? 0) > time()
) {
    respond(buildPayload($lastGoodQuotes, true));
}

$url = 'https://api.twelvedata.com/quote?symbol=' . rawurlencode(implode(',', SYMBOLS))
    . '&apikey=' . rawurlencode($apiKey);

$raw = false;
$error = '';
if (function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 8,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_USERAGENT => 'TradingProHub/1.0',
    ]);
    $raw = curl_exec($ch);
    $err = curl_error($ch);
    $httpStatus = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($raw === false || $httpStatus >= 400) {
        $error = 'Twelve Data request failed: ' . ($err !== '' ? $err : 'HTTP ' . $httpStatus);
    }
} else {
    $context = stream_context_create([
        'http' => ['timeout' => 8, 'header' => "User-Agent: TradingProHub/1.0\r\n"],
    ]);
    $raw = @file_get_contents($url, false, $context);
    if ($raw === false) {
        $error = 'Twelve Data request failed';
    }
}

if ($error !== '') {
    failOrServeStale($error);
}

$json = json_decode((string) $raw, true);
if (!is_array($json)) {
    failOrServeStale('Invalid Twelve Data response');
}
if (isset($json['status']) && $json['status'] === 'error') {
    failOrServeStale('Twelve Data: ' . ($json['message'] ?? 'API error'));
}

$quotes = extractQuotes($json);
if (!$quotes) {
    failOrServeStale('No valid quotes returned by Twelve Data');
}

// Fill any missing symbols from the last successful response so cards never go blank
$stale = false;
foreach ($lastGoodQuotes as $internal => $quote) {
    if (!isset($quotes[$internal]) && is_array($quote) && isset($quote['price'])) {
        $quotes[$internal] = $quote;
        $stale = true;
    }
}

$payload = buildPayload($quotes, $stale);
writeJsonFile(CACHE_FILE, ['expires_at' => time() + $cacheSeconds, 'payload' => $payload]);
writeJsonFile(LAST_GOOD_FILE, $payload);
if (is_file(BACKOFF_FILE)) {
    @unlink(BACKOFF_FILE);
}

respond($payload);
