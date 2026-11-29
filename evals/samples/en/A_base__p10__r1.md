An API operation is **idempotent** if making the same request multiple times has the same effect on the server's state as making it once. The response might differ (e.g., a second `DELETE` might return 404 instead of 200), but the resulting state doesn't change after the first successful call.

## Why it matters

Networks are unreliable. If a client sends a request and the connection drops before it gets a response, it doesn't know whether the server processed it. With idempotent operations, the client can safely retry without worrying about duplicate side effects.

## HTTP examples

| Method | Idempotent? | Why |
|---|---|---|
| `GET` | Yes | Only reads data |
| `PUT` | Yes | Replaces a resource with a given state; doing it twice yields the same result |
| `DELETE` | Yes | Once deleted, deleting again leaves it deleted |
| `HEAD`, `OPTIONS` | Yes | Read-only |
| `POST` | **No** | Typically creates a new resource each time (two POSTs = two orders) |
| `PATCH` | Depends | `{"status": "shipped"}` is idempotent; `{"increment": 1}` is not |

## Concrete contrast

- **Idempotent:** `PUT /users/42 {"email": "a@b.com"}`. Repeating it leaves the email as `a@b.com`.
- **Not idempotent:** `POST /payments {"amount": 50}`. Repeating it charges the customer twice.

## Making non-idempotent operations safe

The common pattern is an **idempotency key**: the client generates a unique ID (e.g., a UUID) and sends it in a header such as `Idempotency-Key: <uuid>`. The server stores the result of the first request with that key and returns the same result for any retry, rather than executing it again. Stripe's API is a well-known example of this.

## Related terms

- **Safe** methods (like `GET`) don't modify state at all. All safe methods are idempotent, but not all idempotent methods are safe (`PUT` and `DELETE` modify state).
- Idempotency is about **server state**, not identical responses or side-effect-free logging.
