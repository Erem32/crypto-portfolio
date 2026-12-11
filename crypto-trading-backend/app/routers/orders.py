from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db
from ..services import trading
from .auth import get_current_user
from .market import get_market_data

router = APIRouter(prefix="/orders", tags=["orders"])


def get_cached_coin_per_symbol(symbol: str) -> schemas.MarketCoin | None:
    coins = get_market_data()
    symbol_upper = symbol.upper()

    for coin in coins:
        if coin.symbol.upper() == symbol_upper:
            return coin
    return None


@router.post("/buy", response_model=schemas.TransactionOut)
def buy(
    payload: schemas.TransactionCreate,
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(get_current_user),
):
    coin = get_cached_coin_per_symbol(payload.symbol)
    if coin is None:
        raise HTTPException(
            status_code=404,
            detail="Symbol not found in current market data",
        )

    try:
        return trading.buy(db, current_user.id, coin, payload.quantity)
    except trading.OrderError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/sell", response_model=schemas.TransactionOut)
def sell(
    payload: schemas.TransactionCreate,
    current_user: models.Users = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    coin = get_cached_coin_per_symbol(payload.symbol)
    if coin is None:
        raise HTTPException(404, detail="Symbol not found in current market data")

    symbol_upper = payload.symbol.upper()

    try:
        return trading.sell(
            db, current_user.id, symbol_upper, coin.priceUSD, payload.quantity
        )
    except trading.AssetNotOwned as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except trading.OrderError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/history", response_model=list[schemas.TransactionOut])
def list_transactions(
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(get_current_user),
    limit: int = Query(20, ge=1, le=100),
):

    q = (
        db.query(models.Transaction)
        .filter(models.Transaction.user_id == current_user.id)
        .order_by(models.Transaction.created_at.desc())
        .limit(limit)
    )
    return q.all()
