import json
import os
import uuid
from datetime import datetime
import boto3
from botocore.exceptions import ClientError
from utils import ok, err, paginate_scan

dynamodb = boto3.resource('dynamodb')
cognito = boto3.client('cognito-idp')

table_name = os.environ.get('TABLE_NAME')
table = dynamodb.Table(table_name)
user_pool_id = os.environ.get('COGNITO_USER_POOL_ID')

def handler(event, context):
    http_method = event.get('httpMethod', '')
    path_parameters = event.get('pathParameters') or {}
    item_id = path_parameters.get('id')

    try:
        if http_method == 'GET':
            if item_id:
                response = table.get_item(Key={'id': item_id})
                if 'Item' not in response:
                    return err('User not found', 404)
                item = response['Item']
                item.pop('password_hash', None)
                return ok(item)
            else:
                query_params = event.get('queryStringParameters') or {}
                limit = int(query_params.get('limit', '50'))
                cursor = query_params.get('cursor')
                items, next_cursor = paginate_scan(table, limit=limit, cursor=cursor)
                for item in items:
                    item.pop('password_hash', None)
                return ok({'items': items, 'next_cursor': next_cursor})

        elif http_method == 'POST':
            body = json.loads(event.get('body') or '{}')
            username = body.get('username')
            email = body.get('email')
            password = body.get('password_hash', '')
            role = body.get('role', 'OPERADOR')

            if not username or not email:
                return err('Username and Email are required')
            if not password:
                return err('Password is required')

            cognito.admin_create_user(
                UserPoolId=user_pool_id,
                Username=email,
                MessageAction='SUPPRESS',
                UserAttributes=[
                    {'Name': 'email', 'Value': email},
                    {'Name': 'email_verified', 'Value': 'true'},
                    {'Name': 'name', 'Value': username},
                    {'Name': 'custom:role', 'Value': role},
                ]
            )
            cognito.admin_set_user_password(
                UserPoolId=user_pool_id,
                Username=email,
                Password=password,
                Permanent=True
            )
            cognito.admin_add_user_to_group(
                UserPoolId=user_pool_id,
                Username=email,
                GroupName=role
            )

            item_id = str(uuid.uuid4())
            now = datetime.utcnow().isoformat() + 'Z'
            item = {
                'id': item_id,
                'username': username,
                'email': email,
                'role': role,
                'is_active': body.get('is_active', True),
                'created_at': now,
                'updated_at': now,
                'last_login': ''
            }
            table.put_item(Item=item)
            return ok(item, 201)

        elif http_method == 'PUT':
            if not item_id:
                return err('Id parameter is required')
            body = json.loads(event.get('body') or '{}')
            response = table.get_item(Key={'id': item_id})
            if 'Item' not in response:
                return err('User not found', 404)
            existing = response['Item']

            old_role = existing.get('role', 'OPERADOR')
            new_role = body.get('role', old_role)
            email = existing.get('email')

            if old_role != new_role and email:
                cognito.admin_remove_user_from_group(
                    UserPoolId=user_pool_id,
                    Username=email,
                    GroupName=old_role
                )
                cognito.admin_add_user_to_group(
                    UserPoolId=user_pool_id,
                    Username=email,
                    GroupName=new_role
                )

            new_password = body.get('password_hash')
            if new_password and email:
                cognito.admin_set_user_password(
                    UserPoolId=user_pool_id,
                    Username=email,
                    Password=new_password,
                    Permanent=True
                )

            updated = {
                'id': item_id,
                'username': body.get('username', existing.get('username')),
                'email': email,
                'role': new_role,
                'is_active': body.get('is_active', existing.get('is_active', True)),
                'created_at': existing.get('created_at'),
                'updated_at': datetime.utcnow().isoformat() + 'Z',
                'last_login': body.get('last_login', existing.get('last_login', ''))
            }
            table.put_item(Item=updated)
            return ok(updated)

        elif http_method == 'DELETE':
            if not item_id:
                return err('Id parameter is required')

            db_response = table.get_item(Key={'id': item_id})
            if 'Item' in db_response:
                email = db_response['Item'].get('email')
                if email:
                    try:
                        cognito.admin_delete_user(
                            UserPoolId=user_pool_id,
                            Username=email
                        )
                    except ClientError as e:
                        if e.response['Error']['Code'] != 'UserNotFoundException':
                            raise

            table.delete_item(Key={'id': item_id})
            return ok({'message': 'User deleted successfully'})

        else:
            return err('Method not allowed', 405)

    except ClientError as e:
        code = e.response['Error']['Code']
        msg = e.response['Error']['Message']
        status = 409 if code == 'UsernameExistsException' else 400 if code == 'InvalidPasswordException' else 500
        return err(msg, status, code=code)
    except Exception as e:
        return err(str(e), 500)
