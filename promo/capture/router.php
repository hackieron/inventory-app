<?php
// For `php -S`: every request goes to the unchanged Laravel app, on the capture's clock.
require __DIR__.'/clock.php';
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['SCRIPT_FILENAME'] = realpath(__DIR__.'/../../backend/public/index.php');
require $_SERVER['SCRIPT_FILENAME'];
