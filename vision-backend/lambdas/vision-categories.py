import json
import os
import uuid
from datetime import datetime
import boto3
from utils import ok, err, paginate_scan

dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('TABLE_NAME')
table = dynamodb.Table(table_name)

def handler(event, context):
    http_method = event.get('httpMethod', '')
    path_parameters = event.get('pathParameters') or {}
    item_id = path_parameters.get('id')

    try:
        if http_method == 'GET':
            if item_id:
                response = table.get_item(Key={'id': item_id})
                if 'Item' not in response:
                    return err('Category not found', 404)
                return ok(response['Item'])
            else:
                query_params = event.get('queryStringParameters') or {}
                limit = int(query_params.get('limit', '50'))
                cursor = query_params.get('cursor')
                items, next_cursor = paginate_scan(table, limit=limit, cursor=cursor)
                return ok({'items': items, 'next_cursor': next_cursor})

        elif http_method == 'POST':
            body = json.loads(event.get('body') or '{}')
            name = body.get('name')
            if not name:
                return err('Name is required')
            item_id = str(uuid.uuid4())
            now = datetime.utcnow().isoformat() + 'Z'
            item = {
                'id': item_id,
                'name': name,
                'description': body.get('description', ''),
                'is_active': body.get('is_active', True),
                'created_at': now,
                'updated_at': now
            }
            table.put_item(Item=item)
            return ok(item, 201)

        elif http_method == 'PUT':
            if not item_id:
                return err('Id parameter is required')
            body = json.loads(event.get('body') or '{}')
            response = table.get_item(Key={'id': item_id})
            if 'Item' not in response:
                return err('Category not found', 404)
            existing = response['Item']
            updated = {
                'id': item_id,
                'name': body.get('name', existing.get('name')),
                'description': body.get('description', existing.get('description', '')),
                'is_active': body.get('is_active', existing.get('is_active', True)),
                'created_at': existing.get('created_at'),
                'updated_at': datetime.utcnow().isoformat() + 'Z'
            }
            table.put_item(Item=updated)
            return ok(updated)

        elif http_method == 'DELETE':
            if not item_id:
                return err('Id parameter is required')
            table.delete_item(Key={'id': item_id})
            return ok({'message': 'Category deleted successfully'})

        else:
            return err('Method not allowed', 405)

    except Exception as e:
        return err(str(e), 500)
