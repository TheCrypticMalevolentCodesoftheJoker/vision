import json
import os
import uuid
from decimal import Decimal
from datetime import datetime
from urllib.parse import urlparse
import boto3
from utils import ok, err, paginate_scan

dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('TABLE_NAME')
table = dynamodb.Table(table_name) if table_name else None

s3_client = boto3.client('s3')
bucket_name = os.environ.get('BUCKET_NAME')

ALLOWED_CONTENT_TYPES = {
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'
}
EXTENSION_MAP = {
    'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png',
    'image/gif': 'gif', 'image/webp': 'webp', 'image/bmp': 'bmp'
}


def extract_s3_key(image_url: str) -> str:
    if not image_url:
        return ''
    if not image_url.startswith('http'):
        return image_url
    try:
        path = urlparse(image_url).path.lstrip('/')
        return path if path.startswith('products/') else ''
    except Exception:
        return ''


def delete_s3_object(image_url: str):
    key = extract_s3_key(image_url)
    if key:
        try:
            s3_client.delete_object(Bucket=bucket_name, Key=key)
        except Exception:
            pass


def handler(event, context):
    http_method = event.get('httpMethod', '')
    path = event.get('path', '')
    path_parameters = event.get('pathParameters') or {}
    item_id = path_parameters.get('id')

    try:
        if '/upload-image' in path:
            if http_method != 'POST':
                return err('Method not allowed', 405)

            body = json.loads(event.get('body') or '{}')
            filename = body.get('filename', 'image.jpg')
            content_type = body.get('contentType', 'image/jpeg').lower()

            if content_type not in ALLOWED_CONTENT_TYPES:
                return err(f'Tipo no permitido: {content_type}. Use JPG, PNG, WebP, GIF o BMP.')

            ext = EXTENSION_MAP.get(content_type, 'jpg')
            s3_key = f"products/{uuid.uuid4()}.{ext}"

            upload_url = s3_client.generate_presigned_url(
                ClientMethod='put_object',
                Params={'Bucket': bucket_name, 'Key': s3_key, 'ContentType': content_type},
                ExpiresIn=3600
            )
            image_url = f"https://{bucket_name}.s3.amazonaws.com/{s3_key}"
            return ok({'upload_url': upload_url, 'image_url': image_url})

        if http_method == 'GET':
            if item_id:
                response = table.get_item(Key={'id': item_id})
                if 'Item' not in response:
                    return err('Product not found', 404)
                return ok(response['Item'])
            else:
                query_params = event.get('queryStringParameters') or {}
                limit = int(query_params.get('limit', '50'))
                cursor = query_params.get('cursor')
                items, next_cursor = paginate_scan(table, limit=limit, cursor=cursor)
                return ok({'items': items, 'next_cursor': next_cursor})

        elif http_method == 'POST':
            body = json.loads(event.get('body') or '{}')
            sku = body.get('sku')
            name = body.get('name')
            if not sku or not name:
                return err('SKU and Name are required')

            new_id = str(uuid.uuid4())
            now = datetime.utcnow().isoformat() + 'Z'
            item = {
                'id': new_id,
                'sku': sku,
                'name': name,
                'description': body.get('description', ''),
                'category_id': body.get('category_id', ''),
                'yolo_class': body.get('yolo_class', ''),
                'price': Decimal(str(body.get('price', 0))),
                'stock': Decimal(str(body.get('stock', 0))),
                'minimum_stock': Decimal(str(body.get('minimum_stock', 0))),
                'image_url': body.get('image_url', ''),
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
                return err('Product not found', 404)

            existing = response['Item']
            old_image_url = existing.get('image_url', '')
            new_image_url = body.get('image_url', old_image_url)

            if old_image_url and new_image_url != old_image_url:
                delete_s3_object(old_image_url)

            price = body.get('price')
            stock = body.get('stock')
            minimum_stock = body.get('minimum_stock')

            updated = {
                'id': item_id,
                'sku': body.get('sku', existing.get('sku')),
                'name': body.get('name', existing.get('name')),
                'description': body.get('description', existing.get('description', '')),
                'category_id': body.get('category_id', existing.get('category_id', '')),
                'yolo_class': body.get('yolo_class', existing.get('yolo_class', '')),
                'price': Decimal(str(price)) if price is not None else existing.get('price'),
                'stock': Decimal(str(stock)) if stock is not None else existing.get('stock'),
                'minimum_stock': Decimal(str(minimum_stock)) if minimum_stock is not None else existing.get('minimum_stock'),
                'image_url': new_image_url,
                'is_active': body.get('is_active', existing.get('is_active', True)),
                'created_at': existing.get('created_at'),
                'updated_at': datetime.utcnow().isoformat() + 'Z'
            }
            table.put_item(Item=updated)
            return ok(updated)

        elif http_method == 'DELETE':
            if not item_id:
                return err('Id parameter is required')

            response = table.get_item(Key={'id': item_id})
            if 'Item' in response:
                delete_s3_object(response['Item'].get('image_url', ''))

            table.delete_item(Key={'id': item_id})
            return ok({'message': 'Product deleted successfully'})

        else:
            return err('Method not allowed', 405)

    except Exception as e:
        return err(str(e), 500)
