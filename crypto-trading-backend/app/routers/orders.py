import csv
import datetime as dt
import io
from collections.abc import Iterator
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db
from ..services import trading
from .auth import get_current_user
from .market import get_market_data

router = APIRouter(prefix="/orders", tags=["orders"])


def get_cached_coin_per_symbol(symbol: str) -> schemas.MarketCoin | None:
    """Find a coin in the market data, ignoring case and surrounding spaces."""
    wanted = symbol.strip().upper()
    for coin in get_market_data():
        if coin.symbol.upper() == wanted:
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

    try:
        return trading.sell(db, current_user.id, coin, payload.quantity)
    except trading.AssetNotOwned as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except trading.OrderError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


class HistoryFilters:
    """Query parameters shared by the history list and its CSV export.

    Dates are whole days in UTC, and `date_to` is included.
    """

    def __init__(
        self,
        symbol: str | None = Query(None, max_length=20),
        side: Literal["BUY", "SELL"] | None = None,
        date_from: dt.date | None = None,
        date_to: dt.date | None = None,
    ):
        if date_from and date_to and date_from > date_to:
            raise HTTPException(
                status_code=422, detail="date_from must not be after date_to"
            )
        self.symbol = symbol.strip().upper() if symbol and symbol.strip() else None
        self.side = side
        self.date_from = date_from
        self.date_to = date_to

    def apply(self, query: Select, user_id: int) -> Select:
        tx = models.Transaction
        query = query.where(tx.user_id == user_id)
        if self.symbol:
            query = query.where(tx.symbol == self.symbol)
        if self.side:
            query = query.where(tx.side == self.side)
        if self.date_from:
            query = query.where(tx.created_at >= _start_of_day(self.date_from))
        if self.date_to:
            next_day = self.date_to + dt.timedelta(days=1)
            query = query.where(tx.created_at < _start_of_day(next_day))
        return query


def _start_of_day(day: dt.date) -> dt.datetime:
    return dt.datetime.combine(day, dt.time.min, tzinfo=dt.UTC)


# Newest first; the id breaks ties so pages never repeat or skip a row.
NEWEST_FIRST = (models.Transaction.created_at.desc(), models.Transaction.id.desc())


@router.get("/history", response_model=schemas.TransactionPage)
def list_transactions(
    filters: HistoryFilters = Depends(),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(get_current_user),
):
    filtered = filters.apply(select(models.Transaction), current_user.id)
    total = db.scalar(select(func.count()).select_from(filtered.subquery())) or 0
    items = db.scalars(
        filtered.order_by(*NEWEST_FIRST).offset((page - 1) * page_size).limit(page_size)
    ).all()
    return schemas.TransactionPage(
        items=[schemas.TransactionOut.model_validate(t) for t in items],
        total=total,
        page=page,
        page_size=page_size,
    )


CSV_COLUMNS = ["date", "symbol", "side", "quantity", "price_usd", "total_value_usd"]


@router.get("/history.csv")
def export_transactions(
    filters: HistoryFilters = Depends(),
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(get_current_user),
) -> StreamingResponse:
    """Every trade matching the filters (not one page) as a CSV download."""
    query = filters.apply(select(models.Transaction), current_user.id).order_by(
        *NEWEST_FIRST
    )
    # Read the rows now: the session closes before the response is streamed.
    trades = db.scalars(query).all()

    def rows() -> Iterator[str]:
        buffer = io.StringIO()
        writer = csv.writer(buffer)
        writer.writerow(CSV_COLUMNS)
        for t in trades:
            created = schemas.to_utc(t.created_at).isoformat() if t.created_at else ""
            writer.writerow(
                [created, t.symbol, t.side, t.quantity, t.price_usd, t.total_value_usd]
            )
            yield buffer.getvalue()
            buffer.seek(0)
            buffer.truncate()
        yield buffer.getvalue()

    return StreamingResponse(
        rows(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="trades.csv"'},
    )
