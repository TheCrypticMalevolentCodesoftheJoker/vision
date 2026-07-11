import json
import os
import uuid
from decimal import Decimal
from datetime import datetime
import boto3
from boto3.dynamodb.conditions import Key
from utils import ok, err, paginate_scan, paginate_query

dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('TABLE_NAME')
table = dynamodb.Table(table_name)

PRODUCTS_TABLE = os.environ.get('PRODUCTS_TABLE_NAME')

def handler(event, context):
    http_method = event.get('httpMethod', '')
    path_parameters = event.get('pathParameters') or {}
    item_id = path_parameters.get('id')

    try:
        if http_method == 'GET':
            if item_id:
                response = table.get_item(Key={'id': item_id})
                if 'Item' not in response:
                    return err('Inventory movement not found', 404)
                return ok(response['Item'])
            else:
                query_params = event.get('queryStringParameters') or {}
                limit = int(query_params.get('limit', '50'))
                cursor = query_params.get('cursor')
                user_id = query_params.get('user_id')
                if user_id:
                    try:
                        items, next_cursor = paginate_query(
                            table, limit=limit, cursor=cursor,
                            IndexName='UserIdIndex',
                            KeyConditionExpression=Key('user_id').eq(user_id),
                        )
                    except Exception:
                        all_items, next_cursor = paginate_scan(table, limit=limit, cursor=cursor)
                        items = [i for i in all_items if i.get('user_id') == user_id]
                else:
                    items, next_cursor = paginate_scan(table, limit=limit, cursor=cursor)
                return ok({'items': items, 'next_cursor': next_cursor})

        elif http_method == 'POST':
            body = json.loads(event.get('body') or '{}')
            product_id = body.get('product_id')
            movement_type = body.get('movement_type')
            quantity = body.get('quantity')
            if not product_id or not movement_type or quantity is None:
                return err('product_id, movement_type, and quantity are required')
            if movement_type not in ('IN', 'OUT'):
                return err('movement_type must be IN or OUT')

            qty = Decimal(str(quantity))
            item_id = str(uuid.uuid4())
            now = datetime.utcnow().isoformat() + 'Z'
            item = {
                'id': item_id,
                'product_id': product_id,
                'user_id': body.get('user_id', ''),
                'movement_type': movement_type,
                'quantity': qty,
                'reference_type': body.get('reference_type', 'ADJUSTMENT'),
                'reference_id': body.get('reference_id', ''),
                'created_at': now
            }
            table.put_item(Item=item)

            if PRODUCTS_TABLE:
                products_table = dynamodb.Table(PRODUCTS_TABLE)
                if movement_type == 'IN':
                    products_table.update_item(
                        Key={'id': product_id},
                        UpdateExpression='SET stock = if_not_exists(stock, :zero) + :qty, updated_at = :now',
                        ExpressionAttributeValues={':qty': qty, ':zero': Decimal('0'), ':now': now}
                    )
                else:
                    products_table.update_item(
                        Key={'id': product_id},
                        UpdateExpression='SET stock = if_not_exists(stock, :zero) - :qty, updated_at = :now',
                        ConditionExpression='attribute_not_exists(stock) OR stock >= :qty',
                        ExpressionAttributeValues={':qty': qty, ':zero': Decimal('0'), ':now': now}
                    )

            return ok(item, 201)

        elif http_method == 'PUT':
            if not item_id:
                return err('Id parameter is required')
            body = json.loads(event.get('body') or '{}')
            response = table.get_item(Key={'id': item_id})
            if 'Item' not in response:
                return err('Inventory movement not found', 404)
            existing = response['Item']
            quantity = body.get('quantity')

            updated = {
                'id': item_id,
                'product_id': body.get('product_id', existing.get('product_id')),
                'movement_type': body.get('movement_type', existing.get('movement_type')),
                'quantity': Decimal(str(quantity)) if quantity is not None else existing.get('quantity'),
                'reference_type': body.get('reference_type', existing.get('reference_type', '')),
                'reference_id': body.get('reference_id', existing.get('reference_id', '')),
                'created_at': existing.get('created_at')
            }
            table.put_item(Item=updated)
            return ok(updated)

        elif http_method == 'DELETE':
            if not item_id:
                return err('Id parameter is required')
            table.delete_item(Key={'id': item_id})
            return ok({'message': 'Inventory movement deleted successfully'})

        else:
            return err('Method not allowed', 405)

    except Exception as e:
        return err(str(e), 500)
