import json
import os
import uuid
from decimal import Decimal
from datetime import datetime
import boto3
from boto3.dynamodb.conditions import Key
from utils import ok, err, to_decimal, paginate_scan, paginate_query

dynamodb = boto3.resource('dynamodb')
client = boto3.client('dynamodb')

SALES_TABLE = os.environ.get('SALES_TABLE_NAME')
PRODUCTS_TABLE = os.environ.get('PRODUCTS_TABLE_NAME')
MOVEMENTS_TABLE = os.environ.get('INVENTORY_MOVEMENTS_TABLE_NAME')


def _build_transaction_item(product_id, qty, unit_price, now):
    item_subtotal = qty * unit_price
    detail_id = str(uuid.uuid4())
    tx = {
        'Update': {
            'TableName': PRODUCTS_TABLE,
            'Key': {'id': {'S': product_id}},
            'UpdateExpression': 'SET stock = stock - :qty, updated_at = :now',
            'ConditionExpression': 'stock >= :qty',
            'ExpressionAttributeValues': {
                ':qty': {'N': str(qty)},
                ':now': {'S': now},
            },
        }
    }
    return tx, detail_id, item_subtotal


def _build_sale_detail_dynamo(detail_id, product_id, qty, unit_price, item_subtotal):
    return {
        'M': {
            'id': {'S': detail_id},
            'product_id': {'S': product_id},
            'quantity': {'N': str(qty)},
            'unit_price': {'N': str(unit_price)},
            'subtotal': {'N': str(item_subtotal)},
        }
    }


def _process_items(items, now):
    transaction_items = []
    sale_details_dynamo = []
    sale_details_response = []
    movement_details = []
    subtotal = Decimal('0.00')
    total_items = 0

    for item in items:
        product_id = item.get('product_id')
        if not product_id:
            return None, 'Each item must have a product_id'
        qty = to_decimal(item.get('quantity', 1))
        unit_price = to_decimal(item.get('unit_price', 0))

        tx, detail_id, item_subtotal = _build_transaction_item(product_id, qty, unit_price, now)
        transaction_items.append(tx)
        sale_details_dynamo.append(_build_sale_detail_dynamo(detail_id, product_id, qty, unit_price, item_subtotal))
        sale_details_response.append({
            'id': detail_id,
            'product_id': product_id,
            'quantity': float(qty),
            'unit_price': float(unit_price),
            'subtotal': float(item_subtotal),
        })
        movement_details.append({
            'product_id': product_id,
            'quantity': int(qty),
            'unit_price': unit_price,
            'subtotal': item_subtotal,
        })
        subtotal += item_subtotal
        total_items += int(qty)

    return {
        'transaction_items': transaction_items,
        'sale_details_dynamo': sale_details_dynamo,
        'sale_details_response': sale_details_response,
        'movement_details': movement_details,
        'subtotal': subtotal,
        'total_items': total_items,
    }, None


def handler(event, context):
    http_method = event.get('httpMethod', '')
    path_parameters = event.get('pathParameters') or {}
    item_id = path_parameters.get('id')

    try:
        if http_method == 'GET':
            sales_db = dynamodb.Table(SALES_TABLE)
            if item_id:
                response = sales_db.get_item(Key={'id': item_id})
                if 'Item' not in response:
                    return err('Sale not found', 404)
                return ok(response['Item'])

            query_params = event.get('queryStringParameters') or {}
            limit = int(query_params.get('limit', '50'))
            cursor = query_params.get('cursor')
            user_id = query_params.get('user_id')
            if user_id:
                try:
                    items, next_cursor = paginate_query(
                        sales_db, limit=limit, cursor=cursor,
                        IndexName='UserIdIndex',
                        KeyConditionExpression=Key('user_id').eq(user_id),
                    )
                except Exception:
                    all_items, next_cursor = paginate_scan(sales_db, limit=limit, cursor=cursor)
                    items = [i for i in all_items if i.get('user_id') == user_id]
            else:
                items, next_cursor = paginate_scan(sales_db, limit=limit, cursor=cursor)
            return ok({'items': items, 'next_cursor': next_cursor})

        elif http_method == 'POST':
            body = json.loads(event.get('body') or '{}')
            payment_method = body.get('payment_method', 'CASH')
            user_id = body.get('user_id', '')
            items = body.get('items', [])

            if not items:
                return err('Items are required for a sale')

            sale_id = str(uuid.uuid4())
            movement_id = str(uuid.uuid4())
            now = datetime.utcnow().isoformat() + 'Z'

            result, error = _process_items(items, now)
            if error:
                return err(error)

            tax = result['subtotal'] * Decimal('0.18')
            total = result['subtotal'] + tax

            result['transaction_items'].append({
                'Put': {
                    'TableName': SALES_TABLE,
                    'Item': {
                        'id': {'S': sale_id},
                        'sale_date': {'S': now},
                        'subtotal': {'N': str(result['subtotal'])},
                        'tax': {'N': str(tax)},
                        'total': {'N': str(total)},
                        'total_items': {'N': str(result['total_items'])},
                        'payment_method': {'S': payment_method},
                        'user_id': {'S': user_id},
                        'details': {'L': result['sale_details_dynamo']},
                        'created_at': {'S': now},
                    },
                }
            })

            client.transact_write_items(TransactItems=result['transaction_items'])

            movements_table = dynamodb.Table(MOVEMENTS_TABLE)
            movements_table.put_item(Item={
                'id': movement_id,
                'user_id': user_id,
                'movement_type': 'OUT',
                'quantity': result['total_items'],
                'reference_type': 'SALE',
                'reference_id': sale_id,
                'details': result['movement_details'],
                'created_at': now,
            })

            return ok({
                'id': sale_id,
                'sale_date': now,
                'subtotal': float(result['subtotal']),
                'tax': float(tax),
                'total': float(total),
                'total_items': result['total_items'],
                'payment_method': payment_method,
                'user_id': user_id,
                'created_at': now,
                'details': result['sale_details_response'],
                'movement': {
                    'id': movement_id,
                    'user_id': user_id,
                    'movement_type': 'OUT',
                    'quantity': result['total_items'],
                    'reference_type': 'SALE',
                    'reference_id': sale_id,
                    'details': result['movement_details'],
                    'created_at': now,
                },
            }, 201)

        elif http_method == 'PUT':
            if not item_id:
                return err('Id parameter is required')
            body = json.loads(event.get('body') or '{}')
            sales_db = dynamodb.Table(SALES_TABLE)
            response = sales_db.get_item(Key={'id': item_id})
            if 'Item' not in response:
                return err('Sale not found', 404)
            existing = response['Item']

            subtotal = body.get('subtotal')
            tax = body.get('tax')
            total = body.get('total')
            total_items = body.get('total_items')

            updated = {
                'id': item_id,
                'sale_date': existing.get('sale_date'),
                'subtotal': to_decimal(subtotal) if subtotal is not None else existing.get('subtotal'),
                'tax': to_decimal(tax) if tax is not None else existing.get('tax'),
                'total': to_decimal(total) if total is not None else existing.get('total'),
                'total_items': to_decimal(total_items) if total_items is not None else existing.get('total_items'),
                'payment_method': body.get('payment_method', existing.get('payment_method')),
                'user_id': body.get('user_id', existing.get('user_id')),
                'created_at': existing.get('created_at'),
            }
            sales_db.put_item(Item=updated)
            return ok(updated)

        elif http_method == 'DELETE':
            if not item_id:
                return err('Id parameter is required')
            sales_db = dynamodb.Table(SALES_TABLE)
            sales_db.delete_item(Key={'id': item_id})
            return ok({'message': 'Sale deleted successfully'})

        else:
            return err('Method not allowed', 405)

    except client.exceptions.TransactionCanceledException:
        return err('Transaction cancelled. Insufficient stock or product missing.', 400)
    except Exception as e:
        return err(str(e), 500)
