import json
import os
import uuid
from decimal import Decimal
from datetime import datetime, timezone
import boto3
from boto3.dynamodb.conditions import Key
from utils import ok, err, paginate_scan, paginate_query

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
                    return err('Detection not found', 404)
                return ok(response['Item'])
            else:
                query_params = event.get('queryStringParameters') or {}
                limit = int(query_params.get('limit', '50'))
                cursor = query_params.get('cursor')
                operator_id = query_params.get('operator_id')
                if operator_id:
                    try:
                        items, next_cursor = paginate_query(
                            table, limit=limit, cursor=cursor,
                            IndexName='OperatorIdIndex',
                            KeyConditionExpression=Key('operator_id').eq(operator_id),
                        )
                    except Exception:
                        all_items, next_cursor = paginate_scan(table, limit=limit, cursor=cursor)
                        items = [i for i in all_items if i.get('operator_id') == operator_id]
                else:
                    items, next_cursor = paginate_scan(table, limit=limit, cursor=cursor)
                return ok({'items': items, 'next_cursor': next_cursor})

        elif http_method == 'POST':
            body = json.loads(event.get('body') or '{}')
            now = datetime.utcnow().isoformat() + 'Z'

            started_at = body.get('started_at', now)
            ended_at = body.get('ended_at', now)
            duration_seconds = body.get('duration_seconds')

            if duration_seconds is None:
                try:
                    dt_start = datetime.fromisoformat(started_at.replace('Z', '+00:00'))
                    dt_end = datetime.fromisoformat(ended_at.replace('Z', '+00:00'))
                    duration_seconds = int((dt_end - dt_start).total_seconds())
                except Exception:
                    duration_seconds = 0

            raw_details = body.get('details', [])
            details = []
            for d in raw_details:
                detail = {
                    'product_id': d.get('product_id', ''),
                    'detected_at': d.get('detected_at', now),
                }
                if d.get('tracking_id') is not None:
                    detail['tracking_id'] = str(d['tracking_id'])
                if d.get('confidence') is not None:
                    detail['confidence'] = Decimal(str(d['confidence']))
                if d.get('detection_latency_ms') is not None:
                    detail['detection_latency_ms'] = int(d['detection_latency_ms'])
                details.append(detail)

            item_id = str(uuid.uuid4())
            item = {
                'id': item_id,
                'operator_id': body.get('operator_id', ''),
                'camera_name': body.get('camera_name', 'default'),
                'started_at': started_at,
                'ended_at': ended_at,
                'duration_seconds': Decimal(str(duration_seconds)),
                'status': 'COMPLETED',
                'details': details,
                'created_at': now
            }
            table.put_item(Item=item)
            return ok(item, 201)

        elif http_method == 'DELETE':
            if not item_id:
                return err('Id parameter is required')
            table.delete_item(Key={'id': item_id})
            return ok({'message': 'Detection deleted successfully'})

        else:
            return err('Method not allowed', 405)

    except Exception as e:
        return err(str(e), 500)
