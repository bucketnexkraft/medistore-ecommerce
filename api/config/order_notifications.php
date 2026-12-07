<?php

return [
    // Always queue external delivery; synchronous transport failures must not fail checkout.
    'connection' => env('ORDER_NOTIFICATION_QUEUE_CONNECTION', 'database'),
];
