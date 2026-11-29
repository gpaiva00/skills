An API operation is idempotent when calling it many times has the same effect as calling it once. The server state after the second or tenth call is the same as after the first call.

This matters because networks fail. If a client sends a request and gets no reply, it does not know if the server processed the request. An idempotent operation lets the client retry without fear of a double effect.

HTTP defines some methods as idempotent by design:

- GET, HEAD, and OPTIONS only read data, so they change nothing.
- PUT replaces a resource with a given value. Sending the same PUT twice leaves the resource in the same state.
- DELETE removes a resource. The second call finds nothing to remove, but the end state is the same. The response code can differ (200 then 404), and that is still idempotent.

POST is usually not idempotent. Sending "create order" twice can create two orders. PATCH depends on the design. "Set status to shipped" is idempotent, but "add 1 to the counter" is not.

Idempotent means the same state change, not the same response. Also, it does not mean the operation is safe. A safe method, such as GET, does not change state at all. DELETE is idempotent but not safe.

To make a non-idempotent operation retry-safe, use an idempotency key. The client generates a unique ID and sends it in a header, for example `Idempotency-Key: 7c9e6679-...`. The server stores the result for that key. If the same key arrives again, the server returns the stored result and does not repeat the work. Payment APIs such as Stripe use this pattern to prevent double charges.
