from collections import deque
from time import monotonic

from sqlalchemy.exc import IntegrityError
from starlette.concurrency import run_in_threadpool
from fastapi import Request, APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from backend.database import get_db
from backend.models import User
from backend.schemas import UserCreate, UserLogin, UserOut, Token
from backend.auth import DUMMY_HASH, hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])

# Bound expensive password operations per client in this worker.
_attempts: dict[str, deque[float]] = {}


async def throttle(request: Request):
    now = monotonic()
    for key in list(_attempts):
        if _attempts[key][-1] <= now - 60:
            del _attempts[key]
    times = _attempts.setdefault(request.client.host if request.client else "unknown", deque())
    while times and times[0] <= now - 60:
        times.popleft()
    if len(times) >= 10:
        raise HTTPException(429, "Too many attempts", headers={"Retry-After": "60"})
    times.append(now)


@router.post("/register", response_model=UserOut, dependencies=[Depends(throttle)])
async def register(user_in: UserCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(func.lower(User.email) == user_in.email.lower()))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Email already registered")

    user = User(email=user_in.email.lower(), hashed_password=await run_in_threadpool(hash_password, user_in.password))
    db.add(user)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(409, "Email already registered") from None
    await db.refresh(user)
    return user

@router.post("/login", response_model=Token, dependencies=[Depends(throttle)])
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == credentials.email))
    user = result.scalar_one_or_none()

    if user is None:
        result = await db.execute(select(User).where(func.lower(User.email) == credentials.email.lower()).limit(2))
        matches = result.scalars().all()
        user = matches[0] if len(matches) == 1 else None

    valid = await run_in_threadpool(
        verify_password, credentials.password, user.hashed_password if user else DUMMY_HASH
    )
    if not user or not valid:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": user.email})
    return Token(access_token=token)

@router.get("/me", response_model=UserOut)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user
