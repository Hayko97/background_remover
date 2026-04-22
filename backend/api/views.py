import io
import base64
from PIL import Image
from rembg import remove
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status


class RemoveBackgroundView(APIView):
    def post(self, request):
        image_file = request.FILES.get('image')

        if not image_file:
            return Response(
                {'error': 'No image provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        allowed_types = ['image/jpeg', 'image/png', 'image/webp']
        if image_file.content_type not in allowed_types:
            return Response(
                {'error': 'Unsupported file type. Please upload a JPEG, PNG, or WebP image.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            input_image = Image.open(image_file)
            output_image = remove(input_image)

            buffer = io.BytesIO()
            output_image.save(buffer, format='PNG')
            buffer.seek(0)

            encoded = base64.b64encode(buffer.read()).decode('utf-8')

            return Response({
                'image': f'data:image/png;base64,{encoded}',
                'filename': image_file.name.rsplit('.', 1)[0] + '_no_bg.png',
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {'error': f'Failed to process image: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
