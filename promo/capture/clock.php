<?php
// Laravel's own idea of "now" during a capture, so a loan can run for days in a minute and every run gives the same dates.
require_once __DIR__.'/../../backend/vendor/autoload.php';
if ($now = @file_get_contents(getenv('PROMO_CLOCK') ?: '')) {
    Carbon\Carbon::setTestNow(trim($now));
    Carbon\CarbonImmutable::setTestNow(trim($now));
}
