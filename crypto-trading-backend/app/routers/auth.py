from fastapi import APIRouter, Depends, HTTPException, Response, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db
from ..security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from ..services import demo
from .market import get_market_data

security = HTTPBearer()
router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED
)
def register_user(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    hashed_pw = hash_password(payload.password)
    user = models.Users(
        email=payload.email, password_hash=hashed_pw, cash_usd=models.STARTING_CASH_USD
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User with this email already exists",
        ) from None


def _token_for(user: models.Users) -> schemas.TokenOut:
    return schemas.TokenOut(
        access_token=create_access_token({"sub": str(user.id)}),
        user=schemas.UserOut.model_validate(user),
    )


@router.post("/login", response_model=schemas.TokenOut)
def login(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    stmt = select(models.Users).where(models.Users.email == payload.email)
    user = db.execute(stmt).scalar_one_or_none()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return _token_for(user)


@router.post(
    "/demo", response_model=schemas.TokenOut, status_code=status.HTTP_201_CREATED
)
def demo_login(db: Session = Depends(get_db)):
    """Create a throwaway demo account with a starter portfolio and sign in."""
    try:
        coins = get_market_data()
    except HTTPException:
        coins = []  # Still give the visitor an account, just with cash only.
    return _token_for(demo.create_demo_user(db, coins))


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> models.Users:

    token = credentials.credentials

    user_id_str = decode_access_token(token)
    if user_id_str is None:
        raise HTTPException(401, "Invalid token")

    user_id = int(user_id_str)
    user = db.get(models.Users, user_id)
    if user is None:
        raise HTTPException(401, "User not found")

    return user


def get_registered_user(
    current_user: models.Users = Depends(get_current_user),
) -> models.Users:
    if current_user.is_demo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Demo accounts can't change their email or password",
        )
    return current_user


@router.get("/me", response_model=schemas.UserOut)
def read_me(current_user: models.Users = Depends(get_current_user)):
    return current_user


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(
    payload: schemas.PasswordChange,
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(get_registered_user),
):
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )

    current_user.password_hash = hash_password(payload.new_password)
    db.add(current_user)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/change-email", response_model=schemas.UserOut)
def change_email(
    payload: schemas.EmailChange,
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(get_registered_user),
):
    current_user.email = payload.email

    try:
        db.add(current_user)
        db.commit()
        db.refresh(current_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already in use",
        ) from None

    return current_user
