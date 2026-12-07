# Customer order emails and SMS

New customer orders send an invoice email with a PDF attachment and an order confirmation SMS, including guest checkout. Each change to order status or payment status sends an email and SMS. Unchanged saves do not send another notification. Courier, gateway, cancellation, and return changes use the same model observer.

Checkout requires an email address. Delivery prefers the shipping email, with the registered account email as a fallback for older orders. Guests receive the attached invoice without signing in.

## Setup

- Configure email delivery in the existing email configuration settings (SMTP, SendGrid, or PHP mail).
- Configure the store's SMS provider, API key, and sender ID in Shop SMS Support. The existing supported provider is Bulk SMS BD.
- Keep the Laravel queue worker running from the API directory:

~~~sh
php artisan queue:work database --queue=default --tries=3 --timeout=60
~~~

The database queue is the default for these notifications. The existing jobs table must be present. To use another asynchronous connection, set ORDER_NOTIFICATION_QUEUE_CONNECTION and run a worker for that connection. Restart workers after deploying code changes; refresh cached configuration if environment settings change.

Email and SMS run as separate jobs after the business transaction commits. Rolled-back orders do not send messages. Each queued job preserves the status at the time of the change. Failed delivery retries up to three attempts, with 60/300/900 second backoff settings, then uses Laravel's failed-job handling. Missing SMS credentials or a missing historical customer address are logged and skipped. Delivery failures are logged with the order, store, event, and channel.

Existing confirmation, shipped, and delivered SMS templates are preserved. Other statuses use the default order_status_updated template; payment changes use order_payment_updated. Both accept customer_name, order_id, shop_name, order_status, and payment_status variables.

## Verification

~~~sh
php vendor/bin/phpunit tests/Feature/EcommerceInvoiceFlowTest.php tests/Feature/EcommerceNotificationTest.php tests/Feature/OrderCustomerCommunicationTest.php
~~~

Tests use SQLite memory, a real PDF render, and mocked delivery providers. They do not send customer messages.
