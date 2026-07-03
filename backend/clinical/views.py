from datetime import date
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Patient, Visit, MedicalReport
from .serializers import (
    PatientSerializer, PatientDetailSerializer, VisitSerializer, MedicalReportSerializer,
    AISummaryInputSerializer, DrugCheckSerializer,
    DiagnosisInputSerializer, PrescriptionInputSerializer
)
from .groq_client import (
    generate_patient_summary, check_drug_interaction,
    generate_diagnosis, generate_prescription, analyze_report
)

class PatientViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Patient.objects.filter(doctor=self.request.user)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PatientDetailSerializer
        return PatientSerializer

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user)

class VisitViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = VisitSerializer

    def get_queryset(self):
        return Visit.objects.filter(doctor=self.request.user)

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ai_summary(request):
    serializer = AISummaryInputSerializer(data=request.data)
    if serializer.is_valid():
        result = generate_patient_summary(serializer.validated_data)
        return Response({'summary': result})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ai_drug_check(request):
    serializer = DrugCheckSerializer(data=request.data)
    if serializer.is_valid():
        result = check_drug_interaction(serializer.validated_data['drugs'])
        return Response({'result': result})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ai_diagnosis(request):
    serializer = DiagnosisInputSerializer(data=request.data)
    if serializer.is_valid():
        result = generate_diagnosis(serializer.validated_data)
        return Response({'diagnosis': result})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ai_prescription(request):
    serializer = PrescriptionInputSerializer(data=request.data)
    if serializer.is_valid():
        result = generate_prescription(serializer.validated_data)
        return Response({'prescription': result})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    user = request.user
    total_patients = Patient.objects.filter(doctor=user).count()
    total_visits = Visit.objects.filter(doctor=user).count()
    today_visits = Visit.objects.filter(doctor=user, date__date=date.today()).count()
    pending_followups = Visit.objects.filter(doctor=user, follow_up_date__gte=date.today()).count()
    
    recent_patients = Patient.objects.filter(doctor=user).order_by('-created_at')[:5]
    recent_visits = Visit.objects.filter(doctor=user).select_related('patient').order_by('-date')[:5]
    
    return Response({
        'total_patients': total_patients,
        'total_visits': total_visits,
        'today_visits': today_visits,
        'pending_followups': pending_followups,
        'recent_patients': PatientSerializer(recent_patients, many=True).data,
        'recent_visits': VisitSerializer(recent_visits, many=True).data,
    })

class MedicalReportViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = MedicalReportSerializer

    def get_queryset(self):
        qs = MedicalReport.objects.filter(doctor=self.request.user)
        patient_id = self.request.query_params.get('patient')
        if patient_id:
            qs = qs.filter(patient_id=patient_id)
        return qs.order_by('-uploaded_at')

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def analyze_medical_report(request):
    report_id = request.data.get('report_id')
    if not report_id:
        return Response({'error': 'report_id is required'}, status=status.HTTP_400_BAD_REQUEST)
    try:
        report = MedicalReport.objects.get(id=report_id, doctor=request.user)
    except MedicalReport.DoesNotExist:
        return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)

    report.ai_analysis = analyze_report(report)
    report.save(update_fields=['ai_analysis'])
    return Response({'analysis': report.ai_analysis})
