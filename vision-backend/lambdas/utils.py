import base64
import json
from decimal import Decimal

HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
}


class DecimalEncoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, Decimal):
            return float(o) if o % 1 > 0 else int(o)
        return super().default(o)


def to_decimal(value) -> Decimal:
    return Decimal(str(value))


def ok(body, status=200):
    return {'statusCode': status, 'headers': HEADERS, 'body': json.dumps(body, cls=DecimalEncoder)}


def err(message, status=400, **extra):
    body = {'error': message}
    body.update(extra)
    return {'statusCode': status, 'headers': HEADERS, 'body': json.dumps(body)}


def _encode_cursor(key: dict) -> str:
    return base64.b64encode(json.dumps(key, cls=DecimalEncoder).encode()).decode()


def _decode_cursor(cursor: str) -> dict:
    return json.loads(base64.b64decode(cursor).decode())


def paginate_scan(table, limit: int = 50, cursor: str | None = None, **kwargs):
    """Scan with cursor-based pagination. Returns (items, next_cursor)."""
    limit = min(limit, 100)
    scan_kwargs = {'Limit': limit, **kwargs}
    if cursor:
        scan_kwargs['ExclusiveStartKey'] = _decode_cursor(cursor)
    response = table.scan(**scan_kwargs)
    items = response.get('Items', [])
    next_cursor = _encode_cursor(response['LastEvaluatedKey']) if 'LastEvaluatedKey' in response else None
    return items, next_cursor


def paginate_query(table, limit: int = 50, cursor: str | None = None, **kwargs):
    """Query with cursor-based pagination. Returns (items, next_cursor)."""
    limit = min(limit, 100)
    query_kwargs = {'Limit': limit, **kwargs}
    if cursor:
        query_kwargs['ExclusiveStartKey'] = _decode_cursor(cursor)
    response = table.query(**query_kwargs)
    items = response.get('Items', [])
    next_cursor = _encode_cursor(response['LastEvaluatedKey']) if 'LastEvaluatedKey' in response else None
    return items, next_cursor
