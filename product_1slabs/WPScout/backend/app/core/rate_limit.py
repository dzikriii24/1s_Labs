import threading
import time
from collections import defaultdict, deque
from typing import Callable
from fastapi import Depends, HTTPException, Request, status

from app.core.security import get_current_user
from app.models.models import User

_lock = threading.Lock()
_buckets: dict[str, deque[float]] = defaultdict(deque)


def rate_limit(scope: str, max_requests: int = 30, window_seconds: int = 60) -> Callable:
    """
    Thread-safe in-memory sliding-window rate limiter dependency for sensitive operations.
    Enforces per-user + client-IP request bounds without external infrastructure.
    """
    def _dependency(request: Request, current_user: User = Depends(get_current_user)) -> User:
        client_ip = request.client.host if request.client else "unknown"
        key = f"{scope}:{current_user.id}:{client_ip}"
        now = time.monotonic()
        cutoff = now - window_seconds

        with _lock:
            q = _buckets[key]
            while q and q[0] < cutoff:
                q.popleft()
            if len(q) >= max_requests:
                retry_after = max(1, int(window_seconds - (now - q[0])))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=(
                        f"Rate limit exceeded for {scope}. "
                        f"Maximum {max_requests} requests per {window_seconds}s allowed."
                    ),
                    headers={"Retry-After": str(retry_after)},
                )
            q.append(now)

        return current_user

    return _dependency

